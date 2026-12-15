import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { drizzle as drizzleD1 } from 'drizzle-orm/d1';
import { drizzle as drizzleLibsql, LibSQLDatabase } from 'drizzle-orm/libsql';
import { drizzle as drizzleSqliteProxy } from 'drizzle-orm/sqlite-proxy';
import { createClient, type Client } from '@libsql/client';
import * as schema from './DrizzleSchema';
import { ensureD1TablesViaHttp, ensureTables } from './DrizzleInit';
import { getAppEnv } from '../../config/AppEnvConfig';

export type DrizzleAppDatabase = LibSQLDatabase<typeof schema>;

let cachedClient: Client | null = null;
let cachedClientKey = '';

let cachedD1Db: DrizzleAppDatabase | null = null;
let cachedD1Key = '';
let d1InitPromise: Promise<void> | null = null;
let d1InitKey = '';

function isDirectoryWritable(dirPath: string): boolean {
  try {
    fs.accessSync(dirPath, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

function normalizeD1Param(value: unknown): string | number | null {
  if (value === undefined || value === null) return null;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'number' || typeof value === 'string') return value;
  return JSON.stringify(value);
}

function createCloudflareD1HttpClient(
  accountId: string,
  databaseId: string,
  apiToken: string
): DrizzleAppDatabase {
  const key = `${accountId}::${databaseId}::${apiToken}`;
  const rawEndpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/raw`;

  const ensureReady = async () => {
    if (!d1InitPromise || d1InitKey !== key) {
      d1InitKey = key;
      d1InitPromise = ensureD1TablesViaHttp(accountId, databaseId, apiToken).catch((err) => {
        d1InitPromise = null;
        throw err;
      });
    }
    await d1InitPromise;
  };

  return drizzleSqliteProxy(
    async (sql, params, method) => {
      await ensureReady();

      const normalizedParams = Array.isArray(params) ? params.map(normalizeD1Param) : [];
      const res = await fetch(rawEndpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sql,
          params: normalizedParams,
        }),
        cache: 'no-store',
      });

      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        errors?: Array<{ message?: string }>;
        result?: Array<{
          success?: boolean;
          results?: { rows?: unknown[][] };
        }>;
      } | null;

      if (!res.ok || !json?.success) {
        const msg =
          json?.errors?.map((e) => e.message).filter(Boolean).join('; ') ||
          `Cloudflare D1 HTTP error (${res.status})`;
        throw new Error(msg);
      }

      const rawRows = json.result?.[0]?.results?.rows ?? [];

      if (method === 'run') {
        return { rows: [] };
      }

      if (method === 'get') {
        return { rows: (rawRows[0] as unknown[]) ?? (undefined as unknown as unknown[]) };
      }

      return { rows: rawRows as unknown[][] };
    },
    { schema }
  ) as unknown as DrizzleAppDatabase;
}

function createSafeLibsqlClient(url: string, authToken?: string): Client {
  const isLocalFile = url.startsWith('file:') && url !== 'file::memory:';

  if (isLocalFile) {
    const fileTarget = url.slice('file:'.length);
    const targetDir = path.dirname(path.resolve(/*turbopackIgnore: true*/ process.cwd(), fileTarget));
    if (!isDirectoryWritable(targetDir)) {
      const tmpPath = path.join(os.tmpdir(), 'chievo-local.db');
      try {
        const tmpClient = createClient({ url: `file:${tmpPath}` });
        ensureTables(tmpClient);
        return tmpClient;
      } catch {
        const memoryClient = createClient({ url: ':memory:' });
        ensureTables(memoryClient);
        return memoryClient;
      }
    }
  }

  try {
    const client = createClient({
      url,
      ...(authToken ? { authToken } : {}),
    });
    ensureTables(client);
    return client;
  } catch (error) {
    console.warn('Primary LibSQL connection failed, falling back to tmp SQLite:', error);
    try {
      const tmpPath = path.join(os.tmpdir(), 'chievo-local.db');
      const tmpClient = createClient({ url: `file:${tmpPath}` });
      ensureTables(tmpClient);
      return tmpClient;
    } catch {
      const memoryClient = createClient({ url: ':memory:' });
      ensureTables(memoryClient);
      return memoryClient;
    }
  }
}

export function getDrizzleClient(d1Binding?: unknown): DrizzleAppDatabase {
  if (d1Binding) {
    return drizzleD1(
      d1Binding as Parameters<typeof drizzleD1>[0],
      { schema }
    ) as unknown as DrizzleAppDatabase;
  }

  const {
    databaseUrl,
    databaseAuthToken,
    cloudflareAccountId,
    cloudflareDatabaseId,
    cloudflareD1Token,
  } = getAppEnv();

  if (cloudflareAccountId && cloudflareDatabaseId && cloudflareD1Token) {
    const d1Key = `${cloudflareAccountId}::${cloudflareDatabaseId}::${cloudflareD1Token}`;
    if (!cachedD1Db || cachedD1Key !== d1Key) {
      cachedD1Db = createCloudflareD1HttpClient(
        cloudflareAccountId,
        cloudflareDatabaseId,
        cloudflareD1Token
      );
      cachedD1Key = d1Key;
    }
    return cachedD1Db;
  }

  const cacheKey = `${databaseUrl}::${databaseAuthToken ?? ''}`;

  if (!cachedClient || cachedClientKey !== cacheKey) {
    cachedClient = createSafeLibsqlClient(databaseUrl, databaseAuthToken);
    cachedClientKey = cacheKey;
  }

  return drizzleLibsql(cachedClient, { schema });
}

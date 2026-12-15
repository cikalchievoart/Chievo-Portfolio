import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { drizzle as drizzleD1 } from 'drizzle-orm/d1';
import { drizzle as drizzleLibsql, LibSQLDatabase } from 'drizzle-orm/libsql';
import { createClient, type Client } from '@libsql/client';
import * as schema from './DrizzleSchema';
import { ensureTables } from './DrizzleInit';
import { getAppEnv } from '../../config/AppEnvConfig';

export type DrizzleAppDatabase = LibSQLDatabase<typeof schema>;

let cachedClient: Client | null = null;
let cachedClientKey = '';

function isDirectoryWritable(dirPath: string): boolean {
  try {
    fs.accessSync(dirPath, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

function createSafeLibsqlClient(url: string, authToken?: string): Client {
  const isLocalFile = url.startsWith('file:') && url !== 'file::memory:';

  if (isLocalFile) {
    const fileTarget = url.slice('file:'.length);
    const targetDir = path.dirname(path.resolve(process.cwd(), fileTarget));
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

  const { databaseUrl, databaseAuthToken } = getAppEnv();
  const cacheKey = `${databaseUrl}::${databaseAuthToken ?? ''}`;

  if (!cachedClient || cachedClientKey !== cacheKey) {
    cachedClient = createSafeLibsqlClient(databaseUrl, databaseAuthToken);
    cachedClientKey = cacheKey;
  }

  return drizzleLibsql(cachedClient, { schema });
}

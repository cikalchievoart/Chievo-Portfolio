import { drizzle as drizzleD1 } from 'drizzle-orm/d1';
import { drizzle as drizzleLibsql, LibSQLDatabase } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './DrizzleSchema';
import { ensureTables } from './DrizzleInit';
import { getAppEnv } from '../../config/AppEnvConfig';

export type DrizzleAppDatabase = LibSQLDatabase<typeof schema>;

export function getDrizzleClient(d1Binding?: unknown): DrizzleAppDatabase {
  if (d1Binding) {
    return drizzleD1(
      d1Binding as Parameters<typeof drizzleD1>[0],
      { schema }
    ) as unknown as DrizzleAppDatabase;
  }

  const { databaseUrl } = getAppEnv();
  const client = createClient({ url: databaseUrl });
  ensureTables(client);

  return drizzleLibsql(client, { schema });
}

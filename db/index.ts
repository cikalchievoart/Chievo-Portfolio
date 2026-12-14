import { drizzle as drizzleD1 } from 'drizzle-orm/d1';
import { drizzle as drizzleLibsql, LibSQLDatabase } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema';
import { ensureTables } from './init';

export type AppDatabase = LibSQLDatabase<typeof schema>;

// Helper to acquire Cloudflare D1 or fallback local LibSQL client
export function getDb(d1Binding?: any): AppDatabase {
  // If running inside Cloudflare Pages / Workers environment with D1 binding
  if (d1Binding) {
    return drizzleD1(d1Binding, { schema }) as unknown as AppDatabase;
  }

  // Fallback for local Node.js environment / dev server using LibSQL (SQLite)
  const client = createClient({
    url: process.env.DATABASE_URL || 'file:local.db',
  });

  // Ensure all tables (users, projects, gallery, skills, experiences, visitor_analytics) exist automatically
  ensureTables(client);

  return drizzleLibsql(client, { schema });
}

import type { Client } from '@libsql/client';

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY DEFAULT 'default',
  name TEXT NOT NULL,
  avatar_url TEXT NOT NULL,
  headline_roles TEXT NOT NULL,
  bio TEXT NOT NULL,
  location TEXT NOT NULL,
  status TEXT NOT NULL,
  email TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  section TEXT NOT NULL,
  description TEXT DEFAULT '',
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT DEFAULT 'IT & Software',
  description TEXT NOT NULL,
  details TEXT,
  tech_stack TEXT NOT NULL,
  image_url TEXT NOT NULL,
  images TEXT,
  demo_url TEXT,
  github_url TEXT,
  modal_type TEXT DEFAULT 'youtube',
  custom_text TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS gallery (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  dimensions TEXT,
  image_url TEXT NOT NULL,
  images TEXT,
  aspect_ratio TEXT DEFAULT '16/9',
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  proficiency INTEGER NOT NULL,
  icon_name TEXT,
  "order" INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS experiences (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL,
  company TEXT NOT NULL,
  period TEXT NOT NULL,
  description TEXT NOT NULL,
  employment_type TEXT DEFAULT 'Full-time',
  duration TEXT DEFAULT '1 yr',
  location TEXT DEFAULT 'Batam, ID',
  skills TEXT DEFAULT '[]',
  achievements TEXT NOT NULL DEFAULT '[]',
  "order" INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  verified INTEGER NOT NULL DEFAULT 0,
  otp_code TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  uploaded_by TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS visitor_analytics (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL DEFAULT '/',
  visitor_hash TEXT NOT NULL,
  country TEXT DEFAULT 'Unknown',
  city TEXT DEFAULT 'Unknown',
  device TEXT DEFAULT 'Desktop',
  browser TEXT DEFAULT 'Chrome',
  referrer TEXT DEFAULT 'Direct',
  duration_seconds INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);
`;

const ADDITIVE_ALTERS = [
  "ALTER TABLE projects ADD COLUMN category TEXT DEFAULT 'IT & Software';",
  'ALTER TABLE projects ADD COLUMN images TEXT;',
  "ALTER TABLE projects ADD COLUMN modal_type TEXT DEFAULT 'youtube';",
  'ALTER TABLE projects ADD COLUMN custom_text TEXT;',
  'ALTER TABLE gallery ADD COLUMN images TEXT;',
  'ALTER TABLE gallery ADD COLUMN description TEXT;',
  'ALTER TABLE skills ADD COLUMN description TEXT;',
  "ALTER TABLE experiences ADD COLUMN employment_type TEXT DEFAULT 'Full-time';",
  "ALTER TABLE experiences ADD COLUMN duration TEXT DEFAULT '1 yr';",
  "ALTER TABLE experiences ADD COLUMN location TEXT DEFAULT 'Batam, ID';",
  "ALTER TABLE experiences ADD COLUMN skills TEXT DEFAULT '[]';",
];

let libsqlInitialized = false;

export function ensureTables(client: Client) {
  if (libsqlInitialized) return;
  try {
    const statements = SCHEMA_SQL.split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const statement of statements) {
      client.execute(statement).catch(() => {});
    }

    for (const sql of ADDITIVE_ALTERS) {
      client.execute(sql).catch(() => {});
    }

    libsqlInitialized = true;
  } catch {
    // Tables already initialized
  }
}

export async function ensureD1TablesViaHttp(
  accountId: string,
  databaseId: string,
  apiToken: string
): Promise<void> {
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/query`;
  const headers = {
    Authorization: `Bearer ${apiToken}`,
    'Content-Type': 'application/json',
  };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ sql: SCHEMA_SQL }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Cloudflare D1 schema initialization failed (${res.status}): ${text}`);
  }

  // Safely apply additive columns for pre-existing tables
  for (const alterSql of ADDITIVE_ALTERS) {
    await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({ sql: alterSql }),
    }).catch(() => {});
  }
}

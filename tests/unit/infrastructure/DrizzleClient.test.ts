import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('DrizzleClient serverless fallback', () => {
  const originalCwd = process.cwd();
  const originalDbUrl = process.env.DATABASE_URL;
  const originalTursoUrl = process.env.TURSO_DATABASE_URL;
  let readOnlyDir: string | null = null;

  afterEach(() => {
    process.chdir(originalCwd);
    if (originalDbUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = originalDbUrl;
    if (originalTursoUrl === undefined) delete process.env.TURSO_DATABASE_URL;
    else process.env.TURSO_DATABASE_URL = originalTursoUrl;

    if (readOnlyDir) {
      try {
        fs.chmodSync(readOnlyDir, 0o755);
        fs.rmSync(readOnlyDir, { recursive: true, force: true });
      } catch {
        // ignore cleanup errors
      }
      readOnlyDir = null;
    }
    vi.resetModules();
  });

  it('falls back safely to tmp SQLite when cwd is read-only and DATABASE_URL is file:local.db', async () => {
    readOnlyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'drizzle-ro-'));
    fs.chmodSync(readOnlyDir, 0o555);
    process.chdir(readOnlyDir);
    delete process.env.DATABASE_URL;
    delete process.env.TURSO_DATABASE_URL;

    vi.resetModules();
    const { getDrizzleClient } = await import('@infrastructure/database/drizzle/DrizzleClient');
    const { DrizzleProjectRepository } = await import(
      '@infrastructure/database/drizzle/repositories/DrizzleProjectRepository'
    );

    const db = getDrizzleClient();
    const repo = new DrizzleProjectRepository(db);
    const projects = await repo.findAll();

    expect(Array.isArray(projects)).toBe(true);
    expect(projects.length).toBeGreaterThan(0);
  });
});

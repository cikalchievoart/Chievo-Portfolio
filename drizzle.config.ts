import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/infrastructure/database/drizzle/DrizzleSchema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  driver: 'd1-http',
  dbCredentials: {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID || 'local',
    databaseId: process.env.CLOUDFLARE_DATABASE_ID || 'local-d1-chievo-portfolio',
    token: process.env.CLOUDFLARE_D1_TOKEN || 'local-token',
  },
});

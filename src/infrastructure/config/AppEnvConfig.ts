export interface AppEnv {
  nodeEnv: string;
  isProduction: boolean;
  databaseUrl: string;
  databaseAuthToken: string | undefined;
  cloudflareAccountId: string | undefined;
  cloudflareDatabaseId: string | undefined;
  cloudflareD1Token: string | undefined;
  jwtSecret: string;
  captchaSecret: string;
  adminEmail: string;
  adminPassword: string;
  emailUser: string | undefined;
  emailPass: string | undefined;
  r2PublicUrl: string | undefined;
}

const DEV_FALLBACK_SECRET = 'chievo-portfolio-fallback-secret-key-32chars!';

export function getAppEnv(): AppEnv {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const isProduction = nodeEnv === 'production';

  const jwtSecret = process.env.JWT_SECRET || DEV_FALLBACK_SECRET;
  const captchaSecret =
    process.env.CAPTCHA_SECRET || process.env.JWT_SECRET || DEV_FALLBACK_SECRET;

  return {
    nodeEnv,
    isProduction,
    databaseUrl:
      process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || 'file:local.db',
    databaseAuthToken:
      process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN || undefined,
    cloudflareAccountId: process.env.CLOUDFLARE_ACCOUNT_ID || undefined,
    cloudflareDatabaseId: process.env.CLOUDFLARE_DATABASE_ID || undefined,
    cloudflareD1Token: process.env.CLOUDFLARE_D1_TOKEN || undefined,
    jwtSecret,
    captchaSecret,
    adminEmail: process.env.ADMIN_EMAIL || 'admin@chievo.com',
    adminPassword: process.env.ADMIN_PASSWORD || 'AdminSecret123!',
    emailUser: process.env.EMAIL_USER,
    emailPass: process.env.EMAIL_PASS,
    r2PublicUrl: process.env.NEXT_PUBLIC_R2_PUBLIC_URL,
  };
}

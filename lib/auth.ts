import { SignJWT, jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'chievo-portfolio-fallback-secret-key-32chars!';
const secretKey = new TextEncoder().encode(JWT_SECRET);

export interface AdminUserPayload {
  sub: string;
  email: string;
  role: string;
}

/**
 * Signs JWT token with 24-hour expiration
 */
export async function signJWTToken(payload: AdminUserPayload): Promise<string> {
  return new SignJWT({ email: payload.email, role: payload.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(secretKey);
}

/**
 * Verifies incoming JWT token signature and expiration
 */
export async function verifyJWTToken(token: string): Promise<AdminUserPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return {
      sub: payload.sub as string,
      email: payload.email as string,
      role: payload.role as string,
    };
  } catch (error) {
    return null;
  }
}

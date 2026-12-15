import { SignJWT, jwtVerify } from 'jose';
import type { AdminSession } from '@domain/entities/AdminSession';
import type { TokenServicePort } from '@domain/ports/TokenServicePort';
import { getAppEnv } from '../config/AppEnvConfig';

export class JoseTokenService implements TokenServicePort {
  private getSecretKey(): Uint8Array {
    return new TextEncoder().encode(getAppEnv().jwtSecret);
  }

  async sign(payload: AdminSession): Promise<string> {
    return new SignJWT({ email: payload.email, role: payload.role })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(payload.sub)
      .setIssuedAt()
      .setExpirationTime('24h')
      .sign(this.getSecretKey());
  }

  async verify(token: string): Promise<AdminSession | null> {
    try {
      const { payload } = await jwtVerify(token, this.getSecretKey());
      return {
        sub: String(payload.sub || ''),
        email: String(payload.email || ''),
        role: String(payload.role || 'admin'),
      };
    } catch {
      return null;
    }
  }
}

import type { AdminSession } from '../entities/AdminSession';

export interface TokenServicePort {
  sign(payload: AdminSession): Promise<string>;
  verify(token: string): Promise<AdminSession | null>;
}

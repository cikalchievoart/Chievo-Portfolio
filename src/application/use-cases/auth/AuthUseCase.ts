import type { AdminSession } from '@domain/entities/AdminSession';
import { UnauthorizedError } from '@domain/errors/UnauthorizedError';
import { ValidationError } from '@domain/errors/ValidationError';
import type { PasswordHasherPort } from '@domain/ports/PasswordHasherPort';
import type { TokenServicePort } from '@domain/ports/TokenServicePort';
import type { LoginDto } from '../../dto/AuthDto';

export interface AdminCredentialSource {
  adminEmail: string;
  adminPassword: string;
}

export interface LoginResult {
  user: { email: string; role: string };
  token: string;
}

export class AuthUseCase {
  constructor(
    private readonly tokenService: TokenServicePort,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly credentials: AdminCredentialSource
  ) {}

  async login(dto: LoginDto): Promise<LoginResult> {
    const email = dto.email?.trim() || '';
    const password = dto.password || '';

    if (!email || !password) {
      throw new ValidationError('Email and password are required');
    }

    let isValid = false;
    if (email === this.credentials.adminEmail) {
      if (password === this.credentials.adminPassword) {
        isValid = true;
      } else {
        const hashedDefault = await this.passwordHasher.hash(this.credentials.adminPassword);
        isValid = await this.passwordHasher.compare(password, hashedDefault);
      }
    }

    if (!isValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = await this.tokenService.sign({
      sub: 'admin-01',
      email,
      role: 'admin',
    });

    return {
      user: { email, role: 'admin' },
      token,
    };
  }

  async verifySession(token: string | null): Promise<AdminSession | null> {
    if (!token) return null;
    return this.tokenService.verify(token);
  }
}

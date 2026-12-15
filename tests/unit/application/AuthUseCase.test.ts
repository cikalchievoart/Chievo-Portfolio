import { describe, expect, it, vi } from 'vitest';
import { AuthUseCase } from '@application/use-cases/auth/AuthUseCase';
import { UnauthorizedError } from '@domain/errors/UnauthorizedError';
import { ValidationError } from '@domain/errors/ValidationError';
import type { PasswordHasherPort } from '@domain/ports/PasswordHasherPort';
import type { TokenServicePort } from '@domain/ports/TokenServicePort';

describe('AuthUseCase', () => {
  const tokenService: TokenServicePort = {
    sign: vi.fn(async () => 'signed-jwt-token'),
    verify: vi.fn(async (t) =>
      t === 'valid' ? { sub: 'admin-01', email: 'admin@chievo.com', role: 'admin' } : null
    ),
  };
  const passwordHasher: PasswordHasherPort = {
    hash: vi.fn(async (s) => `hashed:${s}`),
    compare: vi.fn(async () => false),
  };

  it('returns token and admin user for matching credentials', async () => {
    const useCase = new AuthUseCase(tokenService, passwordHasher, {
      adminEmail: 'admin@chievo.com',
      adminPassword: 'SecretPassword!',
    });

    const result = await useCase.login({
      email: 'admin@chievo.com',
      password: 'SecretPassword!',
    });

    expect(result.token).toBe('signed-jwt-token');
    expect(result.user).toEqual({ email: 'admin@chievo.com', role: 'admin' });
  });

  it('throws ValidationError on missing fields and UnauthorizedError on bad password', async () => {
    const useCase = new AuthUseCase(tokenService, passwordHasher, {
      adminEmail: 'admin@chievo.com',
      adminPassword: 'SecretPassword!',
    });

    await expect(useCase.login({ email: '', password: '' })).rejects.toBeInstanceOf(
      ValidationError
    );
    await expect(
      useCase.login({ email: 'admin@chievo.com', password: 'wrong' })
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });
});

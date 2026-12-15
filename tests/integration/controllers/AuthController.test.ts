import { describe, expect, it } from 'vitest';
import { AuthController } from '@presentation/http/controllers/AuthController';
import { AuthUseCase } from '@application/use-cases/auth/AuthUseCase';
import { JoseTokenService } from '@infrastructure/security/JoseTokenService';
import { BcryptPasswordHasher } from '@infrastructure/security/BcryptPasswordHasher';

describe('AuthController', () => {
  const tokenService = new JoseTokenService();
  const authUseCase = new AuthUseCase(tokenService, new BcryptPasswordHasher(), {
    adminEmail: 'admin@chievo.com',
    adminPassword: 'AdminSecret123!',
  });
  const controller = new AuthController(authUseCase, false);

  it('POST login sets HTTP-only jwt_token cookie and returns 200 on valid credentials', async () => {
    const req = new Request('http://localhost/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@chievo.com',
        password: 'AdminSecret123!',
      }),
    });

    const res = await controller.login(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.token).toBeTruthy();
    expect(res.headers.get('set-cookie')).toContain('jwt_token=');
  });

  it('POST login returns 401 on wrong password', async () => {
    const req = new Request('http://localhost/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@chievo.com',
        password: 'wrong-password',
      }),
    });

    const res = await controller.login(req);
    expect(res.status).toBe(401);
  });
});

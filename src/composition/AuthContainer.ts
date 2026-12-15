import { AuthUseCase } from '@application/use-cases/auth/AuthUseCase';
import { getAppEnv } from '@infrastructure/config/AppEnvConfig';
import { BcryptPasswordHasher } from '@infrastructure/security/BcryptPasswordHasher';
import { JoseTokenService } from '@infrastructure/security/JoseTokenService';
import { AuthController } from '@presentation/http/controllers/AuthController';

export function createAuthContainer() {
  const env = getAppEnv();
  const tokenService = new JoseTokenService();
  const passwordHasher = new BcryptPasswordHasher();

  const authUseCase = new AuthUseCase(tokenService, passwordHasher, {
    adminEmail: env.adminEmail,
    adminPassword: env.adminPassword,
  });

  return {
    tokenService,
    authUseCase,
    authController: new AuthController(authUseCase, env.isProduction),
  };
}

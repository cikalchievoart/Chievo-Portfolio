import type { AuthUseCase } from '@application/use-cases/auth/AuthUseCase';
import { HttpAuthContext } from '../HttpAuthContext';
import { HttpResponse } from '../HttpResponse';

export class AuthController {
  constructor(
    private readonly authUseCase: AuthUseCase,
    private readonly isProduction: boolean
  ) {}

  async login(request: Request) {
    try {
      const body = await request.json();
      const { user, token } = await this.authUseCase.login(body);

      const response = HttpResponse.ok({
        success: true,
        message: 'Login successful',
        user,
        token,
      });

      response.cookies.set('jwt_token', token, {
        httpOnly: true,
        secure: this.isProduction,
        sameSite: 'strict',
        maxAge: 60 * 60 * 24,
        path: '/',
      });

      return response;
    } catch (error) {
      return HttpResponse.error(error, 'Authentication failed');
    }
  }

  async me(request: Request) {
    try {
      const token = await HttpAuthContext.extractToken(request);
      const user = await this.authUseCase.verifySession(token);
      if (!user) {
        return HttpResponse.ok({ authenticated: false }, 401);
      }

      return HttpResponse.ok({ authenticated: true, user });
    } catch {
      return HttpResponse.ok({ authenticated: false }, 401);
    }
  }
}

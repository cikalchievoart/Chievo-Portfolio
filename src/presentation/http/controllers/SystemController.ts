import type { CacheRevalidateUseCase } from '@application/use-cases/system/CacheRevalidateUseCase';
import type { SystemSeedUseCase } from '@application/use-cases/system/SystemSeedUseCase';
import { HttpAuthContext } from '../HttpAuthContext';
import { HttpResponse } from '../HttpResponse';

export class SystemController {
  constructor(
    private readonly seedUseCase: SystemSeedUseCase,
    private readonly revalidateUseCase: CacheRevalidateUseCase
  ) {}

  async seed(request: Request) {
    try {
      const token = await HttpAuthContext.extractToken(request);
      const summary = await this.seedUseCase.execute(token);

      return HttpResponse.ok({
        success: true,
        message:
          'Cloudflare D1 Database synchronized successfully! All projects, multi-image arrays, and gallery captures are now live.',
        summary,
      });
    } catch (error) {
      return HttpResponse.error(error, 'Database seed failed');
    }
  }

  async revalidate(request: Request) {
    try {
      const { searchParams } = new URL(request.url);
      const result = this.revalidateUseCase.execute(searchParams.get('tag'));
      return HttpResponse.ok(result);
    } catch (error) {
      return HttpResponse.error(error, 'Revalidation failed');
    }
  }
}

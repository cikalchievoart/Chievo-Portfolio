import type { AnalyticsUseCase } from '@application/use-cases/analytics/AnalyticsUseCase';
import { HttpResponse } from '../HttpResponse';

function safeDecodeCity(value: string | null): string {
  if (!value) return 'Unknown';
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export class AnalyticsController {
  constructor(private readonly analyticsUseCase: AnalyticsUseCase) {}

  async track(request: Request) {
    try {
      const body = await request.json().catch(() => ({}));
      const country =
        request.headers.get('cf-ipcountry') ||
        request.headers.get('x-vercel-ip-country') ||
        'Local';
      const city = safeDecodeCity(
        request.headers.get('cf-ipcity') || request.headers.get('x-vercel-ip-city')
      );
      const userAgent = request.headers.get('user-agent') || '';
      const rawIp =
        request.headers.get('cf-connecting-ip') ||
        request.headers.get('x-forwarded-for') ||
        request.headers.get('x-real-ip') ||
        'unknown';
      const ip = rawIp.split(',')[0]?.trim() || 'unknown';

      await this.analyticsUseCase.track({
        path: typeof body?.path === 'string' && body.path ? body.path : '/',
        referrer: typeof body?.referrer === 'string' ? body.referrer : 'Direct',
        country,
        city,
        userAgent,
        ip,
      });

      return HttpResponse.ok({ success: true });
    } catch {
      return HttpResponse.ok({ success: false });
    }
  }

  async stats() {
    try {
      const stats = await this.analyticsUseCase.getStats();
      return HttpResponse.ok(
        {
          success: true,
          isRealData: true,
          stats,
        },
        {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        }
      );
    } catch (error) {
      return HttpResponse.error(error, 'Failed to load analytics');
    }
  }
}

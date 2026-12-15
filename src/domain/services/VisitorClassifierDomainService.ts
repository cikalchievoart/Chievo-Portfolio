import type { AnalyticsEvent } from '../entities/AnalyticsEvent';

export interface RawVisitorContext {
  path?: string;
  referrer?: string;
  country?: string;
  city?: string;
  userAgent?: string;
  ip?: string;
  now?: Date;
}

export class VisitorClassifierDomainService {
  public static classify(ctx: RawVisitorContext): Omit<AnalyticsEvent, 'id' | 'createdAt'> {
    const now = ctx.now ?? new Date();
    const today = now.toISOString().slice(0, 10);
    const userAgent = ctx.userAgent || 'Unknown';
    const ip = ctx.ip || '127.0.0.1';

    let hash = 0;
    const raw = `${ip}-${userAgent}-${today}`;
    for (let i = 0; i < raw.length; i++) {
      hash = (hash << 5) - hash + raw.charCodeAt(i);
      hash |= 0;
    }
    const visitorHash = `v_${Math.abs(hash).toString(16)}`;

    let device = 'Desktop';
    if (/mobile/i.test(userAgent)) device = 'Mobile';
    else if (/tablet|ipad/i.test(userAgent)) device = 'Tablet';

    let browser = 'Chrome';
    if (/firefox/i.test(userAgent)) browser = 'Firefox';
    else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) browser = 'Safari';
    else if (/edg/i.test(userAgent)) browser = 'Edge';

    const rawReferrer = ctx.referrer || 'Direct';
    const referrerHost = rawReferrer.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] || 'Direct';

    return {
      path: ctx.path || '/',
      visitorHash,
      country: (ctx.country || 'ID').toUpperCase(),
      city: ctx.city || 'Batam',
      device,
      browser,
      referrer: referrerHost,
      durationSeconds: 0,
    };
  }
}

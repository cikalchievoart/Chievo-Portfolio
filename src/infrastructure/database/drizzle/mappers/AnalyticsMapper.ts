import type { AnalyticsEvent } from '@domain/entities/AnalyticsEvent';
import type { VisitorAnalyticRow } from '../DrizzleSchema';

export class AnalyticsMapper {
  public static toDomain(row: VisitorAnalyticRow): AnalyticsEvent {
    return {
      id: row.id,
      path: row.path,
      visitorHash: row.visitorHash,
      country: row.country || 'ID',
      city: row.city || 'Batam',
      device: row.device || 'Desktop',
      browser: row.browser || 'Chrome',
      referrer: row.referrer || 'Direct',
      durationSeconds: row.durationSeconds ?? 0,
      createdAt: row.createdAt,
    };
  }
}

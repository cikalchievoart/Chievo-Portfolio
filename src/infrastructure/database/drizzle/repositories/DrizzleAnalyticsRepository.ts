import { desc, gte } from 'drizzle-orm';
import type { AnalyticsEvent } from '@domain/entities/AnalyticsEvent';
import type { AnalyticsRepository } from '@domain/ports/AnalyticsRepository';
import type { DrizzleAppDatabase } from '../DrizzleClient';
import * as schema from '../DrizzleSchema';
import { AnalyticsMapper } from '../mappers/AnalyticsMapper';

export class DrizzleAnalyticsRepository implements AnalyticsRepository {
  constructor(private readonly db: DrizzleAppDatabase) {}

  async record(event: Omit<AnalyticsEvent, 'id' | 'createdAt'>): Promise<void> {
    await this.db.insert(schema.visitorAnalytics).values({
      path: event.path,
      visitorHash: event.visitorHash,
      country: event.country,
      city: event.city,
      device: event.device,
      browser: event.browser,
      referrer: event.referrer,
      durationSeconds: event.durationSeconds ?? 0,
    });
  }

  async findSince(isoTimestamp: string): Promise<AnalyticsEvent[]> {
    try {
      const rows = await this.db
        .select()
        .from(schema.visitorAnalytics)
        .where(gte(schema.visitorAnalytics.createdAt, isoTimestamp))
        .orderBy(desc(schema.visitorAnalytics.createdAt));

      return rows.map(AnalyticsMapper.toDomain);
    } catch (error) {
      console.error('DrizzleAnalyticsRepository.findSince fallback to empty:', error);
      return [];
    }
  }
}

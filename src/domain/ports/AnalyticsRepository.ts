import type { AnalyticsEvent } from '../entities/AnalyticsEvent';

export interface AnalyticsRepository {
  record(event: Omit<AnalyticsEvent, 'id' | 'createdAt'>): Promise<void>;
  findSince(isoTimestamp: string): Promise<AnalyticsEvent[]>;
}

import type { AnalyticsSummary } from '@domain/entities/AnalyticsSummary';
import type { AnalyticsRepository } from '@domain/ports/AnalyticsRepository';
import { AnalyticsAggregatorDomainService } from '@domain/services/AnalyticsAggregatorDomainService';
import { VisitorClassifierDomainService } from '@domain/services/VisitorClassifierDomainService';
import type { TrackAnalyticsDto } from '../../dto/AnalyticsDto';

export class AnalyticsUseCase {
  constructor(private readonly analyticsRepo: AnalyticsRepository) {}

  async track(dto: TrackAnalyticsDto): Promise<void> {
    const classified = VisitorClassifierDomainService.classify(dto);
    await this.analyticsRepo.record(classified);
  }

  async getStats(now = new Date()): Promise<AnalyticsSummary> {
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const logs = await this.analyticsRepo.findSince(thirtyDaysAgo);
    return AnalyticsAggregatorDomainService.aggregate(logs, now);
  }
}

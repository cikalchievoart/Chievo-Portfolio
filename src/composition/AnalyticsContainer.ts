import { AnalyticsUseCase } from '@application/use-cases/analytics/AnalyticsUseCase';
import { getDrizzleClient } from '@infrastructure/database/drizzle/DrizzleClient';
import { DrizzleAnalyticsRepository } from '@infrastructure/database/drizzle/repositories/DrizzleAnalyticsRepository';
import { AnalyticsController } from '@presentation/http/controllers/AnalyticsController';

export function createAnalyticsContainer(d1Binding?: unknown) {
  const db = getDrizzleClient(d1Binding);
  const analyticsRepo = new DrizzleAnalyticsRepository(db);
  const analyticsUseCase = new AnalyticsUseCase(analyticsRepo);

  return {
    analyticsUseCase,
    analyticsController: new AnalyticsController(analyticsUseCase),
  };
}

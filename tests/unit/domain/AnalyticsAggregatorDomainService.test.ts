import { describe, expect, it } from 'vitest';
import { AnalyticsAggregatorDomainService } from '@domain/services/AnalyticsAggregatorDomainService';
import type { AnalyticsEvent } from '@domain/entities/AnalyticsEvent';

describe('AnalyticsAggregatorDomainService', () => {
  it('computes 30d totals, today counts, 7-day series, devices, referrers, and countries', () => {
    const fixedNow = new Date('2026-12-15T10:00:00.000Z');
    const logs: AnalyticsEvent[] = [
      {
        path: '/',
        visitorHash: 'v_1',
        country: 'ID',
        city: 'Batam',
        device: 'Desktop',
        browser: 'Chrome',
        referrer: 'Direct',
        createdAt: '2026-12-15T08:00:00.000Z',
      },
      {
        path: '/#projects',
        visitorHash: 'v_1',
        country: 'ID',
        city: 'Batam',
        device: 'Desktop',
        browser: 'Chrome',
        referrer: 'Direct',
        createdAt: '2026-12-15T09:00:00.000Z',
      },
      {
        path: '/',
        visitorHash: 'v_2',
        country: 'SG',
        city: 'Singapore',
        device: 'Mobile',
        browser: 'Safari',
        referrer: 'linkedin.com',
        createdAt: '2026-12-14T14:00:00.000Z',
      },
    ];

    const summary = AnalyticsAggregatorDomainService.aggregate(logs, fixedNow);
    expect(summary.totalViews).toBe(3);
    expect(summary.uniqueVisitors).toBe(2);
    expect(summary.todayViews).toBe(2);
    expect(summary.todayUniques).toBe(1);
    expect(summary.chartSeries).toHaveLength(7);
    expect(summary.chartSeries[6].date).toBe('2026-12-15');
    expect(summary.chartSeries[6].views).toBe(2);
    expect(summary.chartSeries[6].visitors).toBe(1);
    expect(summary.deviceBreakdown).toEqual([
      { name: 'Desktop', count: 2, percentage: 67 },
      { name: 'Mobile', count: 1, percentage: 33 },
    ]);
    expect(summary.topReferrers[0]).toEqual({ source: 'Direct', count: 2 });
    expect(summary.topCountries[0]).toEqual({ country: 'ID', count: 2 });
  });
});

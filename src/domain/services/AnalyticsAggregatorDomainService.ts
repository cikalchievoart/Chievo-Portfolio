import type { AnalyticsEvent } from '../entities/AnalyticsEvent';
import type { AnalyticsChartPoint, AnalyticsSummary } from '../entities/AnalyticsSummary';

export class AnalyticsAggregatorDomainService {
  public static aggregate(logs: AnalyticsEvent[], now = new Date()): AnalyticsSummary {
    const todayStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    ).toISOString();

    const totalViews = logs.length;
    const uniqueVisitors = new Set(logs.map((l) => l.visitorHash)).size;

    const todayLogs = logs.filter((l) => l.createdAt >= todayStart);
    const todayViews = todayLogs.length;
    const todayUniques = new Set(todayLogs.map((l) => l.visitorHash)).size;

    const chartSeries: AnalyticsChartPoint[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().slice(0, 10);
      const dayLabel = d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });

      const dayLogs = logs.filter((l) => l.createdAt.slice(0, 10) === dateStr);
      chartSeries.push({
        date: dateStr,
        label: dayLabel,
        views: dayLogs.length,
        visitors: new Set(dayLogs.map((l) => l.visitorHash)).size,
      });
    }

    const devicesMap: Record<string, number> = {};
    for (const l of logs) {
      const dev = l.device || 'Desktop';
      devicesMap[dev] = (devicesMap[dev] || 0) + 1;
    }
    const totalDeviceCount = Object.values(devicesMap).reduce((a, b) => a + b, 0);
    const deviceBreakdown = Object.entries(devicesMap).map(([name, count]) => ({
      name,
      count,
      percentage: totalDeviceCount > 0 ? Math.round((count / totalDeviceCount) * 100) : 0,
    }));

    const referrersMap: Record<string, number> = {};
    for (const l of logs) {
      const ref = l.referrer || 'Direct';
      referrersMap[ref] = (referrersMap[ref] || 0) + 1;
    }
    const topReferrers = Object.entries(referrersMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([source, count]) => ({ source, count }));

    const countriesMap: Record<string, number> = {};
    for (const l of logs) {
      const country = l.country || 'ID';
      countriesMap[country] = (countriesMap[country] || 0) + 1;
    }
    const topCountries = Object.entries(countriesMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([country, count]) => ({ country, count }));

    return {
      totalViews,
      uniqueVisitors,
      todayViews,
      todayUniques,
      chartSeries,
      deviceBreakdown,
      topReferrers,
      topCountries,
    };
  }
}

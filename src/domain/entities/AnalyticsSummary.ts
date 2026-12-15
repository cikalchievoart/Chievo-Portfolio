export interface AnalyticsChartPoint {
  date: string;
  label: string;
  views: number;
  visitors: number;
}

export interface AnalyticsDeviceStat {
  name: string;
  count: number;
  percentage: number;
}

export interface AnalyticsReferrerStat {
  source: string;
  count: number;
}

export interface AnalyticsCountryStat {
  country: string;
  count: number;
}

export interface AnalyticsRecentEvent {
  id: string;
  path: string;
  device: string;
  browser: string;
  country: string;
  city: string;
  referrer: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalViews: number;
  uniqueVisitors: number;
  todayViews: number;
  todayUniques: number;
  activeVisitorsLast5Min: number;
  chartSeries: AnalyticsChartPoint[];
  deviceBreakdown: AnalyticsDeviceStat[];
  topReferrers: AnalyticsReferrerStat[];
  topCountries: AnalyticsCountryStat[];
  recentEvents: AnalyticsRecentEvent[];
}

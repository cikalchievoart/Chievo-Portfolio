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

export interface AnalyticsSummary {
  totalViews: number;
  uniqueVisitors: number;
  todayViews: number;
  todayUniques: number;
  chartSeries: AnalyticsChartPoint[];
  deviceBreakdown: AnalyticsDeviceStat[];
  topReferrers: AnalyticsReferrerStat[];
  topCountries: AnalyticsCountryStat[];
}

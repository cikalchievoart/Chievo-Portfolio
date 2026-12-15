export interface AnalyticsEvent {
  id?: string;
  path: string;
  visitorHash: string;
  country: string;
  city: string;
  device: string;
  browser: string;
  referrer: string;
  durationSeconds?: number;
  createdAt: string;
}

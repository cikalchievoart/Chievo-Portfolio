export interface RateLimiterPort {
  isLimited(key: string): boolean;
}

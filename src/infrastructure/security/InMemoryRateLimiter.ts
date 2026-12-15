import type { RateLimiterPort } from '@domain/ports/RateLimiterPort';

interface RateLimitRecord {
  count: number;
  firstRequest: number;
}

export class InMemoryRateLimiter implements RateLimiterPort {
  private readonly store = new Map<string, RateLimitRecord>();

  constructor(
    private readonly windowMs = 10 * 60 * 1000,
    private readonly maxRequests = 5
  ) {}

  isLimited(key: string): boolean {
    const now = Date.now();
    const record = this.store.get(key);

    if (!record) {
      this.store.set(key, { count: 1, firstRequest: now });
      return false;
    }

    if (now - record.firstRequest > this.windowMs) {
      this.store.set(key, { count: 1, firstRequest: now });
      return false;
    }

    if (record.count >= this.maxRequests) {
      return true;
    }

    record.count += 1;
    return false;
  }
}

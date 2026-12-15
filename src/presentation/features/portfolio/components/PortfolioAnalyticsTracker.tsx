'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function PortfolioAnalyticsTracker() {
  const pathname = usePathname() || '/';

  useEffect(() => {
    if (pathname.startsWith('/admin') || pathname.startsWith('/api')) {
      return;
    }

    try {
      const dedupeKey = `chievo_tracked_${pathname}`;
      const lastTrackedAt = Number(window.sessionStorage.getItem(dedupeKey) || '0');
      const now = Date.now();
      // Allow re-tracking same path after 60 seconds so active visitors stay accurate
      if (lastTrackedAt && now - lastTrackedAt < 60_000) {
        return;
      }
      window.sessionStorage.setItem(dedupeKey, String(now));
    } catch {
      // Ignore storage access restrictions
    }

    const payload = {
      path: pathname,
      referrer: typeof document !== 'undefined' ? document.referrer || 'Direct' : 'Direct',
    };

    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}

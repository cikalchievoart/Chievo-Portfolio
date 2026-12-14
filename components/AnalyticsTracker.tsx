'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    // Don't track admin dashboard sessions
    if (pathname.startsWith('/admin') || pathname.startsWith('/api')) {
      return;
    }

    try {
      const payload = JSON.stringify({
        path: pathname,
        referrer: document.referrer || 'Direct',
      });

      if (typeof navigator !== 'undefined' && 'sendBeacon' in navigator) {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon('/api/analytics/track', blob);
      } else {
        fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Fail silently
    }
  }, [pathname]);

  return null;
}

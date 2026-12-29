'use client';

import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { useEffect } from 'react';

import { gaMeasurementId, trackPageView } from '@/lib/analytics';

/** Loads Google Analytics and counts each page. Renders nothing while it is off. */
export function GoogleAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    trackPageView();
  }, [pathname]);

  if (!gaMeasurementId) return null;
  return (
    <Script
      id="google-analytics"
      src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
    />
  );
}

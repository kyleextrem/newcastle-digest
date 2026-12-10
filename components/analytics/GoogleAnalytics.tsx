'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useConsent } from '@/hooks/useConsent';
import { contentGroupForPath, GA_MEASUREMENT_ID, sanitizePageLocation } from '@/lib/analytics';

function analyticsAllowed(pathname: string) {
  if (process.env.NODE_ENV !== 'production') return false;
  if (pathname.startsWith('/studio') || pathname.startsWith('/api')) return false;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return false;
  return true;
}

export function GoogleAnalytics() {
  const pathname = usePathname() || '/';
  const consent = useConsent();
  const [enabled, setEnabled] = useState(false);
  const landingPath = useRef<string | null>(null);

  useEffect(() => {
    setEnabled(consent?.analytics === true && analyticsAllowed(pathname));
  }, [consent, pathname]);

  useEffect(() => {
    if (!enabled) return;
    if (landingPath.current === null) {
      landingPath.current = pathname;
      return;
    }
    if (typeof window.gtag !== 'function') return;
    const contentGroup = contentGroupForPath(pathname);
    window.gtag('config', GA_MEASUREMENT_ID, {
      page_location: sanitizePageLocation(window.location.href),
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      ...(contentGroup ? { content_group: contentGroup } : {}),
    });
  }, [enabled, pathname]);

  if (!enabled) return null;

  return (
    <>
      <link rel="preconnect" href="https://www.googletagmanager.com" />
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="gtag" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          function sanitizeLocation(href) {
            try {
              var url = new URL(href);
              var drop = [];
              url.searchParams.forEach(function(value, key) {
                if (key.toLowerCase() === 'email' || value.indexOf('@') !== -1) drop.push(key);
              });
              drop.forEach(function(key) { url.searchParams.delete(key); });
              return url.toString();
            } catch (error) {
              return href;
            }
          }
          gtag('js', new Date());
          (function() {
            var path = window.location.pathname || '/';
            var contentGroup =
              path === '/getaways' || path.indexOf('/getaways/') === 0 ? 'getaways' :
              path === '/journal' || path.indexOf('/journal/') === 0 ? 'journal' :
              path === '/work' || path.indexOf('/work/') === 0 ? 'work' :
              path === '/advertise' || path.indexOf('/advertise/') === 0 ? 'advertise' :
              undefined;
            var config = {
              page_location: sanitizeLocation(window.location.href),
              allow_google_signals: false,
              allow_ad_personalization_signals: false
            };
            if (contentGroup) config.content_group = contentGroup;
            gtag('config', ${JSON.stringify(GA_MEASUREMENT_ID)}, config);
          })();
        `}
      </Script>
    </>
  );
}

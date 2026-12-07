'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useConsent } from '@/hooks/useConsent';

const PIXEL_ID = '491977096926796';

/** Loads only with advertising consent. There is no noscript fallback because consent needs JavaScript. */
export function FacebookPixel() {
  const pathname = usePathname() || '/';
  const consent = useConsent();
  if (pathname.startsWith('/studio') || consent?.advertising !== true) return null;

  return (
    <Script id="fb-pixel" strategy="afterInteractive">
      {`
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${PIXEL_ID}');
        fbq('track', 'PageView');
      `}
    </Script>
  );
}

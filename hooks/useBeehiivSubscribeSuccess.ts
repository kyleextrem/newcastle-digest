'use client';

import { useEffect, useRef } from 'react';
import { trackSignUp } from '@/lib/analytics';
import {
  extractSubscribeEmail,
  isBeehiivSubscribeSuccess,
  thankYouAssignUrl,
} from '@/lib/beehiiv-subscribe-success';
import { markSignupTracked, markSubscribed, rememberPendingEmail } from '@/lib/subscriber-session';

export function useBeehiivSubscribeSuccess(location: string) {
  const handled = useRef(false);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!event.origin?.includes('beehiiv.com')) return;
      if (handled.current) return;

      let payload: unknown = event.data;
      if (typeof payload === 'string') {
        try {
          payload = JSON.parse(payload);
        } catch {
          // Keep the raw string when beehiiv does not send JSON.
        }
      }

      if (!isBeehiivSubscribeSuccess(payload)) return;

      handled.current = true;
      const email = extractSubscribeEmail(payload);
      rememberPendingEmail(email);
      markSubscribed();
      markSignupTracked();

      const assignUrl = thankYouAssignUrl(location, email);
      if (!assignUrl) {
        // No address in the message: leave beehiiv's parent redirect alone so it
        // can append ?email= to /thank-you. Navigating here would drop it.
        trackSignUp({ method: 'beehiiv_embed', location });
        return;
      }

      trackSignUp(
        { method: 'beehiiv_embed', location },
        {
          onComplete: () => {
            window.location.assign(assignUrl);
          },
        },
      );
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [location]);
}

'use client';

import { useEffect, useState } from 'react';
import { CONSENT_CHANGE_EVENT, readConsent, type ConsentChoice } from '@/lib/consent';

/** The visitor's current consent, or null before a choice (and during SSR). */
export function useConsent(): ConsentChoice | null {
  const [consent, setConsent] = useState<ConsentChoice | null>(null);

  useEffect(() => {
    const update = () => setConsent(readConsent());
    update();
    window.addEventListener(CONSENT_CHANGE_EVENT, update);
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, update);
  }, []);

  return consent;
}

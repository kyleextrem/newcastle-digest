'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  OPEN_CONSENT_EVENT,
  readConsent,
  saveConsent,
  type ConsentChoice,
} from '@/lib/consent';

export function ConsentBanner() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [managing, setManaging] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);

  useEffect(() => {
    const current = readConsent();
    if (!current) setOpen(true);

    const openPreferences = () => {
      const saved = readConsent();
      setAnalytics(saved?.analytics === true);
      setAdvertising(saved?.advertising === true);
      setManaging(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, openPreferences);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, openPreferences);
  }, []);

  if (!open || pathname?.startsWith('/studio')) return null;

  const apply = (choice: ConsentChoice) => {
    const withdrawn = saveConsent(choice);
    setOpen(false);
    setManaging(false);
    if (withdrawn) window.location.reload();
  };

  const buttonClass =
    'font-mono-main text-[10px] uppercase tracking-[0.2em] border border-[#251f18] transition-colors';

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-0 z-[100] border-t border-[#251f18]/15 bg-[#faf9f6] text-[#251f18] shadow-[0_-8px_30px_rgba(37,31,24,0.12)]"
    >
      {/* Compact single-row bar on small screens until preferences are opened */}
      {!managing ? (
        <div className="container mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:px-6 md:hidden">
          <p className="min-w-0 flex-1 font-sans-main text-xs leading-snug text-[#251f18]/80">
            Optional cookies for analytics and ads.{' '}
            <Link href="/privacy" className="underline hover:text-[#849bff]">
              Privacy
            </Link>
          </p>
          <button
            type="button"
            onClick={() => apply({ analytics: true, advertising: true })}
            className={`${buttonClass} shrink-0 bg-[#251f18] px-3 py-2 text-[#faf9f6] hover:border-[#849bff] hover:bg-[#849bff]`}
          >
            Accept
          </button>
          <button
            type="button"
            onClick={() => setManaging(true)}
            className={`${buttonClass} shrink-0 px-3 py-2 hover:border-[#849bff] hover:text-[#849bff]`}
          >
            Settings
          </button>
        </div>
      ) : null}

      <div
        className={`container mx-auto max-w-6xl px-4 sm:px-6 md:px-8 ${
          managing ? 'py-5' : 'hidden py-5 md:block'
        }`}
      >
        <p className="font-sans-main text-sm leading-relaxed text-[#251f18]/80 md:text-base">
          We use optional cookies for analytics (Google Analytics) and advertising measurement (Meta
          Pixel). They stay off unless you allow them, and you can change your choice at any time
          from Cookie preferences in the footer. See our{' '}
          <Link href="/privacy" className="underline hover:text-[#849bff]">
            privacy policy
          </Link>
          .
        </p>

        {managing ? (
          <div className="mt-4 space-y-3 font-sans-main text-sm">
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-1"
                checked={analytics}
                onChange={(event) => setAnalytics(event.target.checked)}
              />
              <span>
                <strong>Analytics.</strong> Helps us understand which pages and stories are read so we
                can improve the site.
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-1"
                checked={advertising}
                onChange={(event) => setAdvertising(event.target.checked)}
              />
              <span>
                <strong>Advertising measurement.</strong> Lets Meta measure whether our ads lead to
                newsletter sign-ups.
              </span>
            </label>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => apply({ analytics: true, advertising: true })}
            className={`${buttonClass} bg-[#251f18] px-4 py-3 text-[#faf9f6] hover:border-[#849bff] hover:bg-[#849bff]`}
          >
            Accept all
          </button>
          <button
            type="button"
            onClick={() => apply({ analytics: false, advertising: false })}
            className={`${buttonClass} px-4 py-3 hover:border-[#849bff] hover:text-[#849bff]`}
          >
            Reject all
          </button>
          {managing ? (
            <button
              type="button"
              onClick={() => apply({ analytics, advertising })}
              className={`${buttonClass} px-4 py-3 hover:border-[#849bff] hover:text-[#849bff]`}
            >
              Save preferences
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setManaging(true)}
              className={`${buttonClass} px-4 py-3 hover:border-[#849bff] hover:text-[#849bff]`}
            >
              Manage preferences
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

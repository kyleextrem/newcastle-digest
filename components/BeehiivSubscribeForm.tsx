'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { trackSignUp } from '@/lib/analytics';
import { thankYouPath } from '@/lib/beehiiv-embed';
import { markSignupTracked, markSubscribed, rememberPendingEmail } from '@/lib/subscriber-session';

type Tone = 'onDark' | 'onLight';

type Props = {
  location: string;
  tone?: Tone;
  buttonLabel?: string;
  placeholder?: string;
};

type Status = 'idle' | 'submitting' | 'error';

function readPageAttribution(location: string) {
  if (typeof window === 'undefined') {
    return {
      location,
      utm_source: 'newcastledigest',
      utm_medium: 'website',
      utm_campaign: location,
      referring_site: undefined as string | undefined,
    };
  }

  const params = new URLSearchParams(window.location.search);
  const utm_source = params.get('utm_source')?.trim() || 'newcastledigest';
  const utm_medium = params.get('utm_medium')?.trim() || 'website';
  const utm_campaign = params.get('utm_campaign')?.trim() || location;
  const utm_term = params.get('utm_term')?.trim() || undefined;
  const utm_content = params.get('utm_content')?.trim() || undefined;
  const referring_site =
    document.referrer && !document.referrer.startsWith(window.location.origin)
      ? document.referrer
      : window.location.href;

  return {
    location,
    utm_source,
    utm_medium,
    utm_campaign,
    utm_term,
    utm_content,
    referring_site,
  };
}

export function BeehiivSubscribeForm({
  location,
  tone = 'onDark',
  buttonLabel = 'Join the Digest',
  placeholder = 'Enter your email',
}: Props) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const onDark = tone === 'onDark';

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'submitting') return;

    const trimmed = email.trim().toLowerCase();
    if (!trimmed.includes('@')) {
      setError('Enter a valid email address.');
      setStatus('error');
      return;
    }

    setStatus('submitting');
    setError(null);

    try {
      const attribution = readPageAttribution(location);
      const response = await fetch('/api/beehiiv/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, ...attribution }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || payload?.ok !== true) {
        const message =
          typeof payload?.error === 'string' && payload.error.trim()
            ? payload.error.trim()
            : 'Could not subscribe just now. Try again.';
        setError(
          message === 'Server configuration error'
            ? 'Subscribe is temporarily unavailable. Please try again soon.'
            : message,
        );
        setStatus('error');
        return;
      }

      rememberPendingEmail(trimmed);
      markSubscribed();
      markSignupTracked();
      // Fire analytics, then navigate ourselves. Do not wait on gtag callbacks —
      // those can delay the thank-you handoff by over a second with no benefit.
      trackSignUp({ method: 'site_form', location });
      window.location.assign(thankYouPath(location));
    } catch {
      setError('Could not subscribe just now. Try again.');
      setStatus('error');
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full" noValidate>
      <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-stretch">
        <label className="sr-only" htmlFor={`nd-subscribe-${location}`}>
          Email address
        </label>
        <input
          id={`nd-subscribe-${location}`}
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status === 'error') {
              setStatus('idle');
              setError(null);
            }
          }}
          placeholder={placeholder}
          disabled={status === 'submitting'}
          className={`min-h-[52px] w-full flex-1 rounded-full border px-5 font-sans-main text-sm outline-none transition disabled:opacity-60 sm:text-base ${
            onDark
              ? 'border-white/15 bg-white text-[#251f18] placeholder:text-[#251f18]/45 focus:border-[#849bff]'
              : 'border-[#251f18]/15 bg-white text-[#251f18] placeholder:text-[#251f18]/40 focus:border-[#849bff]'
          }`}
        />
        <button
          type="submit"
          disabled={status === 'submitting'}
          className={`min-h-[52px] shrink-0 rounded-full px-6 font-mono-main text-[10px] uppercase tracking-widest transition-colors disabled:opacity-60 ${
            onDark
              ? 'bg-[#849bff] text-white hover:bg-[#6a7be6]'
              : 'bg-[#251f18] text-[#faf9f6] hover:bg-[#849bff]'
          }`}
        >
          {status === 'submitting' ? 'Joining…' : buttonLabel}
        </button>
      </div>
      {error ? (
        <p
          className={`mt-3 text-left font-sans-main text-sm ${
            onDark ? 'text-[#ffb4b4]' : 'text-[#b42318]'
          }`}
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </form>
  );
}

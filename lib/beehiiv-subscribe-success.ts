import { thankYouPath } from '@/lib/beehiiv-embed';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object') return null;
  return value as Record<string, unknown>;
}

function emailCandidate(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().toLowerCase();
  return EMAIL_PATTERN.test(trimmed) ? trimmed : null;
}

/** Pull a subscriber address from beehiiv postMessage payloads when present. */
export function extractSubscribeEmail(payload: unknown): string | null {
  const direct = emailCandidate(payload);
  if (direct) return direct;

  const obj = asRecord(payload);
  if (!obj) {
    if (typeof payload !== 'string') return null;
    const match = payload.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    return emailCandidate(match?.[0] ?? null);
  }

  for (const key of ['email', 'subscriber_email', 'subscriberEmail']) {
    const found = emailCandidate(obj[key]);
    if (found) return found;
  }

  const nested = asRecord(obj.data) ?? asRecord(obj.payload) ?? asRecord(obj.subscriber);
  if (nested) {
    for (const key of ['email', 'subscriber_email', 'subscriberEmail']) {
      const found = emailCandidate(nested[key]);
      if (found) return found;
    }
  }

  return null;
}

export function isBeehiivSubscribeSuccess(payload: unknown) {
  const payloadText =
    typeof payload === 'string' ? payload.toLowerCase() : JSON.stringify(payload ?? '').toLowerCase();
  const hasSubscribeSignal =
    payloadText.includes('subscribe') ||
    payloadText.includes('subscription') ||
    payloadText.includes('beehiiv');
  const hasSuccessSignal =
    payloadText.includes('success') ||
    payloadText.includes('submitted') ||
    payloadText.includes('complete') ||
    payloadText.includes('confirmed');
  return hasSubscribeSignal && hasSuccessSignal;
}

/**
 * Always return a thank-you URL for embed fallbacks.
 * Prefer navigating with a known email already stored in sessionStorage.
 * Waiting for beehiiv's iframe parent redirect is unreliable on this site.
 */
export function thankYouAssignUrl(location: string, _email: string | null): string {
  return thankYouPath(location);
}

/** Prefer explicit email params, then any query value that looks like an address. */
export function emailFromSearchParams(params: {
  get(name: string): string | null;
  forEach(callback: (value: string, key: string) => void): void;
}): string | null {
  for (const key of ['email', 'subscriber_email', 'subscriberEmail']) {
    const found = emailCandidate(params.get(key));
    if (found) return found;
  }

  let fallback: string | null = null;
  params.forEach((value) => {
    if (fallback) return;
    fallback = emailCandidate(value);
  });
  return fallback;
}

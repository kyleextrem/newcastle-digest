import { readBeehiivResponse, type BeehiivClient } from '@/lib/beehiiv-subscriber';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PUBLICATION_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const MAX_EMAIL = 254;
const MAX_ATTR = 200;
const MAX_REFERRING_SITE = 500;

export type SubscribeAttribution = {
  location: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  referringSite?: string;
};

export type SubscribeRequest =
  | { ok: true; email: string; attribution: SubscribeAttribution }
  | { ok: false; error: string };

export type SubscribeResult =
  | { ok: true; status: number; alreadySubscribed: boolean }
  | { ok: false; status: number; error: string };

export function parseSubscribeRequest(body: unknown): SubscribeRequest {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Invalid JSON body' };
  }
  const record = body as Record<string, unknown>;
  const email = normalizeEmail(record.email);
  if (!email) return { ok: false, error: 'A valid email is required' };

  const location = clip(asString(record.location) || 'website', MAX_ATTR) || 'website';
  return {
    ok: true,
    email,
    attribution: {
      location,
      utmSource: optionalAttr(record.utm_source) || 'newcastledigest',
      utmMedium: optionalAttr(record.utm_medium) || 'website',
      utmCampaign: optionalAttr(record.utm_campaign) || location,
      utmTerm: optionalAttr(record.utm_term),
      utmContent: optionalAttr(record.utm_content),
      referringSite: clip(asString(record.referring_site), MAX_REFERRING_SITE) || undefined,
    },
  };
}

export async function createBeehiivSubscription(
  input: {
    publicationId: string | undefined;
    email: string;
    attribution: SubscribeAttribution;
    sendWelcomeEmail?: boolean;
  },
  client: BeehiivClient,
): Promise<SubscribeResult> {
  const publicationId = input.publicationId?.trim() ?? '';
  if (!PUBLICATION_ID_PATTERN.test(publicationId)) {
    return { ok: false, status: 500, error: 'Server configuration error' };
  }

  const body: Record<string, unknown> = {
    email: input.email,
    reactivate_existing: false,
    send_welcome_email: input.sendWelcomeEmail ?? true,
    double_opt_override: 'not_set',
    utm_source: input.attribution.utmSource,
    utm_medium: input.attribution.utmMedium,
    utm_campaign: input.attribution.utmCampaign,
  };
  if (input.attribution.utmTerm) body.utm_term = input.attribution.utmTerm;
  if (input.attribution.utmContent) body.utm_content = input.attribution.utmContent;
  if (input.attribution.referringSite) body.referring_site = input.attribution.referringSite;

  try {
    const result = await client({
      path: `/publications/${publicationId}/subscriptions`,
      method: 'POST',
      body,
    });

    if (result.ok) {
      return { ok: true, status: result.status || 200, alreadySubscribed: false };
    }

    // Beehiiv commonly returns 400 when the address is already subscribed.
    // Treat that as success so the thank-you flow still opens.
    if (result.status === 400 && looksAlreadySubscribed(result.body)) {
      return { ok: true, status: 200, alreadySubscribed: true };
    }

    if (result.status === 429) {
      return { ok: false, status: 429, error: 'Too many requests. Try again shortly.' };
    }

    return { ok: false, status: 502, error: 'Could not complete subscription just now.' };
  } catch {
    return { ok: false, status: 502, error: 'Could not complete subscription just now.' };
  }
}

export function createBeehiivHttpClient(apiKey: string): BeehiivClient {
  return async (call) => {
    const res = await fetch(`https://api.beehiiv.com/v2${call.path}`, {
      method: call.method,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json',
        ...(call.body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: call.body === undefined ? undefined : JSON.stringify(call.body),
    });
    return readBeehiivResponse(res.status, await res.text());
  };
}

function looksAlreadySubscribed(body: unknown): boolean {
  const text = JSON.stringify(body ?? '').toLowerCase();
  return (
    text.includes('already') ||
    text.includes('exists') ||
    text.includes('subscribed') ||
    text.includes('active')
  );
}

function normalizeEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  if (!email || email.length > MAX_EMAIL || !EMAIL_PATTERN.test(email)) return null;
  return email;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function optionalAttr(value: unknown): string | undefined {
  const clipped = clip(asString(value), MAX_ATTR);
  return clipped || undefined;
}

function clip(value: string, max: number): string {
  return value.trim().slice(0, max);
}

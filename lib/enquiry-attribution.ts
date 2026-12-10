/**
 * First-party campaign attribution for advertising enquiries.
 * Captured into HubSpot deal notes; never forwarded to Meta or GA as PII.
 */

export const ENQUIRY_ATTRIBUTION_STORAGE_KEY = 'nd_enquiry_attribution';

export type EnquiryAttribution = {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  landingPage: string;
  referrer: string;
};

const LIMITS = {
  utm: 200,
  landingPage: 500,
  referrer: 500,
} as const;

const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const;

export function emptyEnquiryAttribution(): EnquiryAttribution {
  return {
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
    utmContent: '',
    utmTerm: '',
    landingPage: '',
    referrer: '',
  };
}

/** Persist first-touch UTMs and landing URL for the browser session. */
export function captureEnquiryAttribution(): EnquiryAttribution {
  if (typeof window === 'undefined') return emptyEnquiryAttribution();

  const existing = readStoredAttribution();
  const params = new URLSearchParams(window.location.search);
  const fromUrl = {
    utmSource: clip(params.get('utm_source') ?? '', LIMITS.utm),
    utmMedium: clip(params.get('utm_medium') ?? '', LIMITS.utm),
    utmCampaign: clip(params.get('utm_campaign') ?? '', LIMITS.utm),
    utmContent: clip(params.get('utm_content') ?? '', LIMITS.utm),
    utmTerm: clip(params.get('utm_term') ?? '', LIMITS.utm),
  };
  const hasUrlUtms = UTM_KEYS.some((key) => Boolean(params.get(key)?.trim()));

  const landingPage =
    existing.landingPage ||
    clip(`${window.location.pathname}${window.location.search}`, LIMITS.landingPage);
  const referrer =
    existing.referrer ||
    clip(document.referrer && !isSameOrigin(document.referrer) ? document.referrer : '', LIMITS.referrer);

  const next: EnquiryAttribution = {
    utmSource: hasUrlUtms ? fromUrl.utmSource : existing.utmSource,
    utmMedium: hasUrlUtms ? fromUrl.utmMedium : existing.utmMedium,
    utmCampaign: hasUrlUtms ? fromUrl.utmCampaign : existing.utmCampaign,
    utmContent: hasUrlUtms ? fromUrl.utmContent : existing.utmContent,
    utmTerm: hasUrlUtms ? fromUrl.utmTerm : existing.utmTerm,
    landingPage,
    referrer,
  };

  try {
    sessionStorage.setItem(ENQUIRY_ATTRIBUTION_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // sessionStorage may be unavailable; still return the in-memory capture.
  }

  return next;
}

export function readEnquiryAttribution(): EnquiryAttribution {
  if (typeof window === 'undefined') return emptyEnquiryAttribution();
  const stored = readStoredAttribution();
  if (hasAnyAttribution(stored)) return stored;
  return captureEnquiryAttribution();
}

export function parseEnquiryAttribution(value: unknown): EnquiryAttribution {
  const empty = emptyEnquiryAttribution();
  if (!value || typeof value !== 'object' || Array.isArray(value)) return empty;
  const body = value as Record<string, unknown>;
  return {
    utmSource: readLimited(body.utmSource, LIMITS.utm),
    utmMedium: readLimited(body.utmMedium, LIMITS.utm),
    utmCampaign: readLimited(body.utmCampaign, LIMITS.utm),
    utmContent: readLimited(body.utmContent, LIMITS.utm),
    utmTerm: readLimited(body.utmTerm, LIMITS.utm),
    landingPage: readLimited(body.landingPage, LIMITS.landingPage),
    referrer: readLimited(body.referrer, LIMITS.referrer),
  };
}

export function formatEnquiryAttribution(attribution: EnquiryAttribution): string[] {
  const lines: string[] = [];
  if (attribution.utmSource) lines.push(`utm_source: ${attribution.utmSource}`);
  if (attribution.utmMedium) lines.push(`utm_medium: ${attribution.utmMedium}`);
  if (attribution.utmCampaign) lines.push(`utm_campaign: ${attribution.utmCampaign}`);
  if (attribution.utmContent) lines.push(`utm_content: ${attribution.utmContent}`);
  if (attribution.utmTerm) lines.push(`utm_term: ${attribution.utmTerm}`);
  if (attribution.landingPage) lines.push(`Landing page: ${attribution.landingPage}`);
  if (attribution.referrer) lines.push(`Referrer: ${attribution.referrer}`);
  return lines;
}

function readStoredAttribution(): EnquiryAttribution {
  try {
    const raw = sessionStorage.getItem(ENQUIRY_ATTRIBUTION_STORAGE_KEY);
    if (!raw) return emptyEnquiryAttribution();
    return parseEnquiryAttribution(JSON.parse(raw) as unknown);
  } catch {
    return emptyEnquiryAttribution();
  }
}

function hasAnyAttribution(attribution: EnquiryAttribution): boolean {
  return Boolean(
    attribution.utmSource ||
      attribution.utmMedium ||
      attribution.utmCampaign ||
      attribution.utmContent ||
      attribution.utmTerm ||
      attribution.landingPage ||
      attribution.referrer,
  );
}

function isSameOrigin(href: string): boolean {
  try {
    return new URL(href).origin === window.location.origin;
  } catch {
    return false;
  }
}

function clip(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function readLimited(value: unknown, max: number): string {
  return typeof value === 'string' ? clip(value, max) : '';
}

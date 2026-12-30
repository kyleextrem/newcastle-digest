import { hasAdvertisingConsent, hasAnalyticsConsent } from './consent';

export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'G-XK7000CZS7';

export const META_ADVERTISING_ENQUIRY_EVENT = 'AdvertisingEnquiry';

export type AnalyticsParams = Record<string, string | number | boolean | (() => void) | undefined>;

type Gtag = (...args: unknown[]) => void;
type Fbq = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    fbq?: Fbq;
  }
}

/** Prevents accidental double-fires from the same successful submission. */
let lastMetaEnquiryKey = '';
let lastMetaEnquiryAt = 0;

function installGtagStub(): Gtag | null {
  if (typeof window === 'undefined') return null;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer?.push(arguments);
    };
  }
  return window.gtag;
}

export function sanitizePageLocation(href: string): string {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return href;
  }

  const drop: string[] = [];
  url.searchParams.forEach((value, key) => {
    if (key.toLowerCase() === 'email' || value.includes('@')) {
      drop.push(key);
    }
  });
  for (const key of drop) {
    url.searchParams.delete(key);
  }
  return url.toString();
}

export function trackEvent(name: string, params?: AnalyticsParams) {
  // Without consent nothing is queued, so nothing is sent if consent is given later.
  if (!hasAnalyticsConsent()) return;
  const gtag = installGtagStub();
  if (!gtag) return;

  const cleaned = params
    ? Object.fromEntries(Object.entries(params).filter((entry) => entry[1] !== undefined))
    : undefined;

  gtag('event', name, cleaned);
}

export function trackSignUp(
  input: { method: string; location: string },
  options?: { onComplete?: () => void },
) {
  if (typeof window === 'undefined') return;

  const finish = options?.onComplete;
  let finished = false;
  const complete = () => {
    if (finished) return;
    finished = true;
    finish?.();
  };

  trackEvent('sign_up', {
    method: input.method,
    location: input.location,
    ...(finish ? { event_callback: complete, event_timeout: 1000 } : {}),
  });

  if (finish) {
    window.setTimeout(complete, 1200);
  }
}

export type SponsorTrackingParams = {
  campaign_id: string;
  sponsor_id: string;
  article_id?: string;
  placement_type: string;
  content_section: 'journal' | 'getaways' | 'work' | string;
};

export function trackJournalAdvertisingCta(location: string) {
  trackEvent('journal_advertising_cta_click', { location });
}

export function trackGetawaysPartnershipCta(location: string) {
  trackEvent('getaways_partnership_cta_click', { location });
}

export function trackAdvertisingCtaClick(params: {
  product_id: string;
  placement: string;
}) {
  trackEvent('advertising_cta_click', params);
}

export function trackAdvertisingEnquiryOpen(params: {
  product_id: string;
  social_plus: boolean;
  placement: string;
}) {
  trackEvent('advertising_enquiry_open', params);
}

export function trackFeaturedListingClick(params: { listing_type: 'event' | 'job' }) {
  trackEvent('featured_listing_click', params);
}

export function trackDirectoryReferralClick(params: {
  placement: string;
  destination: string;
  query?: string;
}) {
  trackEvent('directory_referral_click', params);
}

export function trackAdvertisingEnquirySuccess(params: {
  product_id: string;
  social_plus: boolean;
  source: string;
  additional_interests?: string;
}) {
  trackEvent('advertising_enquiry_success', params);
  trackMetaAdvertisingEnquiry({
    product_id: params.product_id,
    source: params.source,
  });
}

/**
 * Dedicated Meta custom conversion for successful advertising enquiries.
 * Fires only with advertising cookie consent. Never includes PII.
 */
export function trackMetaAdvertisingEnquiry(params: {
  product_id: string;
  source: string;
}) {
  if (typeof window === 'undefined') return;
  if (!hasAdvertisingConsent()) return;
  if (typeof window.fbq !== 'function') return;

  const key = `${params.source}:${params.product_id}`;
  const now = Date.now();
  if (key === lastMetaEnquiryKey && now - lastMetaEnquiryAt < 3000) return;
  lastMetaEnquiryKey = key;
  lastMetaEnquiryAt = now;

  window.fbq('trackCustom', META_ADVERTISING_ENQUIRY_EVENT, {
    content_name: params.product_id,
    content_category: params.source,
  });
  // Standard Meta Lead event for ad optimisation; same consent and no PII.
  window.fbq('track', 'Lead', {
    content_name: params.product_id,
    content_category: params.source,
  });
}

export function trackSponsorImpression(params: SponsorTrackingParams) {
  trackEvent('sponsor_impression', params);
}

export function trackSponsorClick(params: SponsorTrackingParams & { link_url?: string }) {
  trackEvent('sponsor_click', params);
}

export function trackGetawaysBookingClick(params: {
  article_id: string;
  article_slug?: string;
  link_type: 'official_website' | 'booking';
  /** Prefer this over `commercial` when distinguishing affiliate vs direct booking clicks. */
  link_role?: 'affiliate' | 'direct';
  commercial: boolean;
  content_section?: 'getaways' | string;
}) {
  trackEvent('getaways_booking_click', params);
}

export function trackGetawaysDestinationClick(params: {
  destination_slug: string;
  destination_title?: string;
  placement: string;
}) {
  trackEvent('getaways_destination_click', params);
}

export function trackGetawaysCategorySelect(params: {
  category_id: string;
  placement: string;
}) {
  trackEvent('getaways_category_select', params);
}

export function trackGetawaysFinderInteract(params: {
  filter_name: 'drive_time' | 'duration' | 'category';
  filter_value: string | number;
  results_count?: number;
}) {
  trackEvent('getaways_finder_interact', params);
}

export function trackGetawaysFinderResults(params: {
  drive_time: number;
  duration: string;
  category: string;
  results_count: number;
}) {
  trackEvent('getaways_finder_results', params);
}

export function trackGetawaysLocalDiscoveryClick(params: {
  article_id: string;
  article_slug?: string;
  placement: string;
}) {
  trackEvent('getaways_local_discovery_click', params);
}

export function trackGetawaysTransportModeSelect(params: {
  transport_mode: 'all' | 'local' | 'drive' | 'fly';
  placement: string;
}) {
  trackEvent('getaways_transport_mode_select', params);
}

export function trackGetawaysFlightDestinationClick(params: {
  destination_slug: string;
  destination_iata?: string;
  placement: string;
}) {
  trackEvent('getaways_flight_destination_click', params);
}

export function trackGetawaysFlightBookingClick(params: {
  destination_slug: string;
  destination_iata?: string;
  commercial: boolean;
}) {
  trackEvent('getaways_flight_booking_click', params);
}

export function trackArticleShare(params: {
  article_id: string;
  method: 'copy' | 'native';
  content_section?: 'journal' | 'getaways' | string;
}) {
  trackEvent('article_share', params);
}

/** Content group for GA4 reporting. Keep values stable. */
export function contentGroupForPath(pathname: string): string | undefined {
  if (pathname === '/getaways' || pathname.startsWith('/getaways/')) return 'getaways';
  if (pathname === '/journal' || pathname.startsWith('/journal/')) return 'journal';
  if (pathname === '/work' || pathname.startsWith('/work/')) return 'work';
  if (pathname === '/advertise' || pathname.startsWith('/advertise/')) return 'advertise';
  return undefined;
}

export const EVENTS_SITE_URL = 'https://events.newcastledigest.com';
export const EVENTS_FEED_URL = `${EVENTS_SITE_URL}/api/public/upcoming`;
export const EVENTS_FEED_REVALIDATE_SECONDS = 900;

export type EventsWindowId = 'week' | 'weekend';

export type DirectoryEvent = {
  slug: string;
  name: string;
  url: string;
  startAt: string | null;
  endAt: string | null;
  isAllDay: boolean;
  timezone: string;
  venueName: string | null;
  suburb: string | null;
  categoryName: string | null;
  priceLabel: string | null;
};

export type DirectoryWindow = {
  id: EventsWindowId;
  label: string;
  href: string;
  events: DirectoryEvent[];
};

export type DirectoryFeed = {
  generatedAt: string;
  timezone: string;
  source: 'json' | 'html' | 'none';
  windows: DirectoryWindow[];
};

type FeedJsonEvent = {
  slug?: unknown;
  name?: unknown;
  url?: unknown;
  startAt?: unknown;
  endAt?: unknown;
  isAllDay?: unknown;
  timezone?: unknown;
  venueName?: unknown;
  suburb?: unknown;
  categoryName?: unknown;
  priceType?: unknown;
  priceFromCents?: unknown;
};

type FeedJsonWindow = {
  id?: unknown;
  label?: unknown;
  href?: unknown;
  events?: unknown;
};

const WINDOW_META: Record<
  EventsWindowId,
  { label: string; href: string; whenParam: 'week' | 'weekend' }
> = {
  week: {
    label: 'This week',
    href: `${EVENTS_SITE_URL}/events?when=week`,
    whenParam: 'week',
  },
  weekend: {
    label: 'This weekend',
    href: `${EVENTS_SITE_URL}/events/this-weekend`,
    whenParam: 'weekend',
  },
};

const MONTHS: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

export async function getUpcomingEventsDirectory(
  options: {
    windows?: EventsWindowId[];
    limit?: number;
  } = {},
): Promise<DirectoryFeed> {
  const windows = options.windows ?? (['week', 'weekend'] as EventsWindowId[]);
  const limit = clampLimit(options.limit ?? 12);

  const fromJson = await fetchJsonFeed(windows, limit);
  if (fromJson) {
    return fromJson;
  }

  const fromHtml = await fetchHtmlFallback(windows, limit);
  if (fromHtml) {
    return fromHtml;
  }

  return {
    generatedAt: new Date().toISOString(),
    timezone: 'Australia/Sydney',
    source: 'none',
    windows: windows.map((id) => ({
      id,
      label: WINDOW_META[id].label,
      href: WINDOW_META[id].href,
      events: [],
    })),
  };
}

async function fetchJsonFeed(
  windows: EventsWindowId[],
  limit: number,
): Promise<DirectoryFeed | null> {
  try {
    const url = new URL(EVENTS_FEED_URL);
    url.searchParams.set('windows', windows.join(','));
    url.searchParams.set('limit', String(limit));

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      next: { revalidate: EVENTS_FEED_REVALIDATE_SECONDS },
    });

    if (!res.ok) {
      return null;
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return null;
    }

    const data = (await res.json()) as {
      generatedAt?: unknown;
      timezone?: unknown;
      windows?: Record<string, FeedJsonWindow>;
    };

    if (!data.windows || typeof data.windows !== 'object') {
      return null;
    }

    const parsedWindows: DirectoryWindow[] = [];
    for (const id of windows) {
      const raw = data.windows[id];
      const events = Array.isArray(raw?.events)
        ? raw.events
            .map((event) => normalizeJsonEvent(event as FeedJsonEvent))
            .filter((event): event is DirectoryEvent => event !== null)
            .slice(0, limit)
        : [];

      parsedWindows.push({
        id,
        label:
          typeof raw?.label === 'string' && raw.label.trim()
            ? raw.label.trim()
            : WINDOW_META[id].label,
        href:
          typeof raw?.href === 'string' && raw.href.startsWith('http')
            ? raw.href
            : WINDOW_META[id].href,
        events,
      });
    }

    const hasAny = parsedWindows.some((window) => window.events.length > 0);
    if (!hasAny) {
      return null;
    }

    return {
      generatedAt:
        typeof data.generatedAt === 'string' && data.generatedAt
          ? data.generatedAt
          : new Date().toISOString(),
      timezone:
        typeof data.timezone === 'string' && data.timezone
          ? data.timezone
          : 'Australia/Sydney',
      source: 'json',
      windows: parsedWindows,
    };
  } catch {
    return null;
  }
}

async function fetchHtmlFallback(
  windows: EventsWindowId[],
  limit: number,
): Promise<DirectoryFeed | null> {
  try {
    const results = await Promise.all(
      windows.map(async (id) => {
        const href = `${EVENTS_SITE_URL}/events?when=${WINDOW_META[id].whenParam}`;
        const res = await fetch(href, {
          method: 'GET',
          headers: { Accept: 'text/html' },
          next: { revalidate: EVENTS_FEED_REVALIDATE_SECONDS },
        });
        if (!res.ok) {
          return {
            id,
            label: WINDOW_META[id].label,
            href: WINDOW_META[id].href,
            events: [] as DirectoryEvent[],
          };
        }
        const html = await res.text();
        return {
          id,
          label: WINDOW_META[id].label,
          href: WINDOW_META[id].href,
          events: parseDirectoryHtml(html, limit),
        };
      }),
    );

    if (!results.some((window) => window.events.length > 0)) {
      return null;
    }

    return {
      generatedAt: new Date().toISOString(),
      timezone: 'Australia/Sydney',
      source: 'html',
      windows: results,
    };
  } catch {
    return null;
  }
}

export function parseDirectoryHtml(html: string, limit = 12): DirectoryEvent[] {
  const articles = html.match(/<article\b[\s\S]*?<\/article>/gi) ?? [];
  const events: DirectoryEvent[] = [];
  const seen = new Set<string>();

  for (const article of articles) {
    if (events.length >= limit) break;

    const titleMatch = article.match(
      /<h3\b[^>]*>\s*<a\b[^>]*href="(\/events\/([a-z0-9-]+))"[^>]*>([\s\S]*?)<\/a>/i,
    );
    if (!titleMatch) continue;

    const path = titleMatch[1];
    const slug = titleMatch[2];
    const name = decodeHtml(stripTags(titleMatch[3])).trim();
    if (!slug || !name || seen.has(slug)) continue;
    if (slug === 'calendar' || slug === 'featured' || slug === 'this-weekend') continue;

    seen.add(slug);

    const weekday = article.match(
      /href="\/events\/[^"]+"[^>]*>\s*<span[^>]*>([A-Za-z]{3})<\/span>/i,
    )?.[1];
    const day = article.match(
      /font-black[^>]*>\s*(\d{1,2})\s*<\/span>/i,
    )?.[1];
    const month = article.match(
      /kicker mt-1\.5 text-subtle[^>]*>\s*([A-Za-z]{3})\s*<\/span>/i,
    )?.[1];

    const venueMatch = article.match(
      /href="\/venues\/[^"]+"[^>]*>([\s\S]*?)<\/a>\s*(?:·|&middot;|&bull;)\s*([^<]+)/i,
    );
    const venueOnly = article.match(/href="\/venues\/[^"]+"[^>]*>([\s\S]*?)<\/a>/i);
    const categoryMatch = article.match(
      /href="\/categories\/[^"]+"[^>]*>([\s\S]*?)<\/a>/i,
    );

    const venueName = venueMatch
      ? decodeHtml(stripTags(venueMatch[1])).trim()
      : venueOnly
        ? decodeHtml(stripTags(venueOnly[1])).trim()
        : null;
    const suburb = venueMatch ? decodeHtml(stripTags(venueMatch[2])).trim() : null;
    const categoryName = categoryMatch
      ? decodeHtml(stripTags(categoryMatch[1])).trim()
      : null;

    const priceLabel = extractPriceLabel(article);
    const isAllDay = />\s*All day\s*</i.test(article);
    const startAt = estimateStartAt(weekday, day, month);

    events.push({
      slug,
      name,
      url: `${EVENTS_SITE_URL}${path}`,
      startAt,
      endAt: null,
      isAllDay,
      timezone: 'Australia/Sydney',
      venueName: venueName || null,
      suburb: suburb || null,
      categoryName: categoryName || null,
      priceLabel,
    });
  }

  return events;
}

function normalizeJsonEvent(raw: FeedJsonEvent): DirectoryEvent | null {
  const slug = typeof raw.slug === 'string' ? raw.slug.trim() : '';
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (!slug || !name) return null;

  const url =
    typeof raw.url === 'string' && raw.url.startsWith('http')
      ? raw.url
      : `${EVENTS_SITE_URL}/events/${slug}`;

  return {
    slug,
    name,
    url,
    startAt: typeof raw.startAt === 'string' ? raw.startAt : null,
    endAt: typeof raw.endAt === 'string' ? raw.endAt : null,
    isAllDay: Boolean(raw.isAllDay),
    timezone:
      typeof raw.timezone === 'string' && raw.timezone
        ? raw.timezone
        : 'Australia/Sydney',
    venueName: typeof raw.venueName === 'string' ? raw.venueName : null,
    suburb: typeof raw.suburb === 'string' ? raw.suburb : null,
    categoryName: typeof raw.categoryName === 'string' ? raw.categoryName : null,
    priceLabel: formatPriceLabel(
      typeof raw.priceType === 'string' ? raw.priceType : null,
      typeof raw.priceFromCents === 'number' ? raw.priceFromCents : null,
    ),
  };
}

function formatPriceLabel(
  priceType: string | null,
  priceFromCents: number | null,
): string | null {
  switch (priceType) {
    case 'free':
      return 'Free';
    case 'paid':
      if (priceFromCents === null || !Number.isFinite(priceFromCents)) {
        return 'Paid';
      }
      return new Intl.NumberFormat('en-AU', {
        style: 'currency',
        currency: 'AUD',
        maximumFractionDigits: priceFromCents % 100 === 0 ? 0 : 2,
      }).format(priceFromCents / 100);
    case 'varies':
      return 'Price varies';
    case 'unspecified':
    case null:
      return null;
    default:
      return null;
  }
}

function extractPriceLabel(article: string): string | null {
  if (/>\s*Free\s*</i.test(article)) return 'Free';
  const money = article.match(/\$\d+(?:\.\d{2})?/);
  if (money) return money[0];
  if (/>\s*Price varies\s*</i.test(article)) return 'Price varies';
  if (/>\s*Paid\s*</i.test(article)) return 'Paid';
  return null;
}

function estimateStartAt(
  weekday: string | undefined,
  day: string | undefined,
  month: string | undefined,
): string | null {
  if (!day || !month) return null;
  const monthIndex = MONTHS[month];
  if (monthIndex === undefined) return null;

  const dayNum = Number.parseInt(day, 10);
  if (!Number.isFinite(dayNum) || dayNum < 1 || dayNum > 31) return null;

  const now = new Date();
  const sydneyParts = new Intl.DateTimeFormat('en-AU', {
    timeZone: 'Australia/Sydney',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now);
  const currentYear = Number(
    sydneyParts.find((part) => part.type === 'year')?.value,
  );
  const currentMonth =
    Number(sydneyParts.find((part) => part.type === 'month')?.value) - 1;
  const currentDay = Number(
    sydneyParts.find((part) => part.type === 'day')?.value,
  );

  let year = currentYear;
  if (
    monthIndex < currentMonth ||
    (monthIndex === currentMonth && dayNum < currentDay)
  ) {
    year = currentYear + 1;
  }

  const isoDate = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
  // Date-only values are reliable enough for listing tiles; keep as calendar date.
  void weekday;
  return isoDate;
}

function clampLimit(value: number) {
  if (!Number.isFinite(value)) return 12;
  return Math.min(24, Math.max(1, Math.floor(value)));
}

function stripTags(value: string) {
  return value.replace(/<[^>]+>/g, ' ');
}

function decodeHtml(value: string) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatEventWhen(event: DirectoryEvent): string | null {
  if (!event.startAt) return null;

  const hasTime = event.startAt.includes('T');
  const date = new Date(event.startAt);
  if (!Number.isFinite(date.getTime())) {
    // Calendar date YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(event.startAt)) {
      const [y, m, d] = event.startAt.split('-').map(Number);
      const local = new Date(Date.UTC(y, m - 1, d, 12));
      return new Intl.DateTimeFormat('en-AU', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      }).format(local);
    }
    return null;
  }

  if (!hasTime || event.isAllDay) {
    return new Intl.DateTimeFormat('en-AU', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      timeZone: event.timezone || 'Australia/Sydney',
    }).format(date);
  }

  return new Intl.DateTimeFormat('en-AU', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: event.timezone || 'Australia/Sydney',
  }).format(date);
}

export function eventsItemListJsonLd(
  events: DirectoryEvent[],
  pageUrl: string,
) {
  const reliable = events.filter(
    (event) =>
      event.name &&
      event.url &&
      event.startAt &&
      (/^\d{4}-\d{2}-\d{2}/.test(event.startAt) ||
        Number.isFinite(Date.parse(event.startAt))),
  );

  if (reliable.length === 0) {
    return null;
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: "What's On in Newcastle",
    url: pageUrl,
    numberOfItems: reliable.length,
    itemListElement: reliable.map((event, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Event',
        name: event.name,
        url: event.url,
        startDate: event.startAt,
        ...(event.endAt ? { endDate: event.endAt } : {}),
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        eventStatus: 'https://schema.org/EventScheduled',
        location: {
          '@type': 'Place',
          name: event.venueName || event.suburb || 'Newcastle',
          address: {
            '@type': 'PostalAddress',
            addressLocality: event.suburb || 'Newcastle',
            addressRegion: 'NSW',
            addressCountry: 'AU',
          },
        },
      },
    })),
  };
}

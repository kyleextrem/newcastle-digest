import type { Metadata } from 'next';
import { EventsPage } from '@/components/EventsPage';
import {
  eventsItemListJsonLd,
  getUpcomingEventsDirectory,
} from '@/lib/events-directory';
import { OPEN_GRAPH_WEBSITE, SITE_URL } from '@/lib/site';
import { breadcrumbJsonLd } from '@/lib/structured-data';

// Keep in sync with EVENTS_FEED_REVALIDATE_SECONDS in lib/events-directory.ts
export const revalidate = 900;

const EVENTS_URL = `${SITE_URL}/events`;
const TITLE = "What's On in Newcastle | Newcastle Digest";
const DESCRIPTION =
  "What's on in Newcastle, NSW this week and this weekend. A local guide to gigs, markets, festivals, sport, culture and other events around Newcastle.";
const OG_IMAGE = `${SITE_URL}/newcastle/205005-2-379ef717-0a0e-41b2-b8d1-25dce36cc346.png`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/events' },
  openGraph: {
    ...OPEN_GRAPH_WEBSITE,
    title: TITLE,
    description: DESCRIPTION,
    url: EVENTS_URL,
    images: [{ url: OG_IMAGE }],
  },
  twitter: {
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export default async function Page() {
  const feed = await getUpcomingEventsDirectory({
    windows: ['week', 'weekend'],
    limit: 12,
  });

  const listedEvents = feed.windows.flatMap((window) => window.events);
  const itemListSchema = eventsItemListJsonLd(listedEvents, EVENTS_URL);
  const breadcrumbSchema = breadcrumbJsonLd([
    { name: 'Home', url: SITE_URL },
    { name: "What's On in Newcastle", url: EVENTS_URL },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {itemListSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
        />
      ) : null}
      <EventsPage feed={feed} />
    </>
  );
}

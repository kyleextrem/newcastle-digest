import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site';

/** Public SEO defaults for /getaways. Studio can override via getawaysSettings. */
export const GETAWAYS_SEO_TITLE =
  'Weekend Getaways & Holidays from Newcastle NSW | Newcastle Digest';

export const GETAWAYS_SEO_DESCRIPTION =
  'Discover weekend getaways, road trips, unique accommodation and holidays from Newcastle NSW. Explore regional escapes and destinations you can fly to from Newcastle Airport.';

export const DEFAULT_GETAWAYS_INTRO =
  'Places worth escaping to from Newcastle. Discover weekend getaways, road trips, unique accommodation and regional holidays - including destinations you can reach by car or from Newcastle Airport.';

export const GETAWAYS_PURPOSE_COPY =
  'Getaways is Newcastle Digest’s travel vertical for locals who want inspiration close to home: Hunter Valley weekends, coastal escapes, unique stays and short-haul trips from Newcastle NSW.';

/** Reader-facing hero line. Keywords from the purpose copy stay in the same sentence. */
export const GETAWAYS_READER_SUPPORT =
  'From hidden gems on our doorstep to weekends away and holidays that start at Newcastle Airport. Find somewhere worth exploring.'

/** Recommended UTM values for Getaways distribution. Keep values stable for GA4 reporting. */
export const GETAWAYS_UTM = {
  newsletter: {
    utm_source: 'newsletter',
    utm_medium: 'email',
    utm_campaign: 'getaways',
  },
  instagram: {
    utm_source: 'instagram',
    utm_medium: 'social',
    utm_campaign: 'getaways',
  },
} as const;

export function getawaysLandingJsonLd(input: {
  title: string;
  description: string;
  items: Array<{ name: string; url: string }>;
}) {
  const pageUrl = `${SITE_URL}/getaways`;
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Getaways', item: pageUrl },
    ],
  };

  const collection = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: input.title,
    description: input.description,
    url: pageUrl,
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
    },
    about: {
      '@type': 'Thing',
      name: 'Weekend getaways and holidays from Newcastle NSW',
    },
    ...(input.items.length
      ? {
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: input.items.map((item, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: item.name,
              url: item.url,
            })),
          },
        }
      : {}),
  };

  return { breadcrumb, collection };
}

export function getawaysOgImage(coverUrl?: string | null) {
  return coverUrl || DEFAULT_OG_IMAGE;
}

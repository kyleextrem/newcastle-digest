import { HomePage } from '@/components/HomePage';
import type { Metadata } from 'next';
import { getLatestGetaway, getRecentPosts } from '@/lib/sanity';
import { listActiveProducts } from '@/lib/shop-catalog';
import { SITE_URL, OPEN_GRAPH_WEBSITE, DEFAULT_OG_IMAGE } from '@/lib/site';

export const revalidate = 3600;

const HOME_URL = SITE_URL;
const OG_IMAGE_URL = `${HOME_URL}${DEFAULT_OG_IMAGE}`;
const HOME_TITLE = "Newcastle Digest | What's On in Newcastle NSW Every Week";
const HOME_DESCRIPTION =
  "What's on in Newcastle NSW this week? Newcastle Digest is the independent weekly guide covering events, live music, food, sport, culture, history and things to do around Newcastle.";

export const metadata: Metadata = {
  title: {
    absolute: HOME_TITLE,
  },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: HOME_URL,
  },
  openGraph: {
    ...OPEN_GRAPH_WEBSITE,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: HOME_URL,
    images: [{ url: OG_IMAGE_URL }],
  },
  twitter: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [OG_IMAGE_URL],
  },
};

const MARKET_TOTE_SLUG = 'newcastle-digest-market-tote-bag';
const MARKET_TOTE_FALLBACK_IMAGE =
  'https://cdn.sanity.io/images/ouk5r1ce/production/561730836518d45b02ffbca765a39454e2dc7abe-1680x2898.webp';

async function getHomepageToteImage(): Promise<string> {
  try {
    const products = await listActiveProducts();
    return (
      products.find((product) => product.slug === MARKET_TOTE_SLUG)?.imageUrl ??
      MARKET_TOTE_FALLBACK_IMAGE
    );
  } catch {
    return MARKET_TOTE_FALLBACK_IMAGE;
  }
}

export default async function Page() {
  const [journalPosts, latestGetaway, toteImageUrl] = await Promise.all([
    getRecentPosts(),
    getLatestGetaway(),
    getHomepageToteImage(),
  ]);

  return (
    <HomePage journalPosts={journalPosts} latestGetaway={latestGetaway} toteImageUrl={toteImageUrl} />
  );
}

import { AdvertiseLanding } from '@/components/AdvertiseLanding';
import type { Metadata } from 'next';
import { OPEN_GRAPH_WEBSITE, SITE_URL } from '@/lib/site';

const ADVERTISE_URL = `${SITE_URL}/advertise`;
const ADVERTISE_OG_IMAGE_URL =
  `${SITE_URL}/newcastle/205091-2-09d6d7c1-47e3-48d7-84a4-672f358f231d.png`;

export const metadata: Metadata = {
  title: {
    absolute: 'Advertise with Newcastle Digest',
  },
  description:
    'Get your business in front of Newcastle through Newcastle Digest newsletter advertising, sponsored articles and brand partnerships. Advertising opportunities from $250.',
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: '/work',
  },
  openGraph: {
    ...OPEN_GRAPH_WEBSITE,
    title: 'Advertise with Newcastle Digest',
    description:
      'Reach Newcastle locals through newsletter advertising, sponsored articles and brand partnerships.',
    url: ADVERTISE_URL,
    images: [{ url: ADVERTISE_OG_IMAGE_URL }],
  },
  twitter: {
    images: [ADVERTISE_OG_IMAGE_URL],
  },
};

export default function AdvertisePage() {
  return <AdvertiseLanding />;
}

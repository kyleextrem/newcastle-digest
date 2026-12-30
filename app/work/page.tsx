import { WorkWithUs } from '@/components/WorkWithUs';
import type { Metadata } from 'next';
import { SITE_URL, OPEN_GRAPH_WEBSITE } from '@/lib/site';

const WORK_URL = `${SITE_URL}/work`;
const WORK_OG_IMAGE_URL =
  `${SITE_URL}/newcastle/205091-2-09d6d7c1-47e3-48d7-84a4-672f358f231d.png`;

export const metadata: Metadata = {
  title: {
    absolute: 'Advertise in Newcastle | Newcastle Digest',
  },
  description:
    'Reach Newcastle locals through newsletter advertising, sponsored articles, guide sponsorships, Directory listings, tourism campaigns and local experiences with Newcastle Digest.',
  alternates: {
    canonical: '/work',
  },
  openGraph: {
    ...OPEN_GRAPH_WEBSITE,
    title: 'Advertise in Newcastle | Newcastle Digest',
    description:
      'Reach Newcastle locals through newsletter advertising, sponsored articles, guide sponsorships, Directory listings, tourism campaigns and local experiences with Newcastle Digest.',
    url: WORK_URL,
    images: [{ url: WORK_OG_IMAGE_URL }],
  },
  twitter: {
    images: [WORK_OG_IMAGE_URL],
  },
};

export default async function Page({
  searchParams,
}: {
  searchParams?: Promise<{ product?: string | string[] }>;
}) {
  const params = searchParams ? await searchParams : undefined;
  const raw = params?.product;
  const initialProduct = Array.isArray(raw) ? raw[0] : raw;

  return <WorkWithUs initialProduct={initialProduct} />;
}

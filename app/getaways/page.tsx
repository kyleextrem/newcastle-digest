import type { Metadata } from 'next'
import { GetawaysLanding } from '@/components/getaways/GetawaysLanding'
import {
  getawaysLandingJsonLd,
  getawaysOgImage,
} from '@/lib/getaways-seo'
import { getawayCoverUrl } from '@/lib/getaways-media'
import { getGetawaysLandingData } from '@/lib/sanity'
import { OPEN_GRAPH_WEBSITE, SITE_NAME, SITE_URL } from '@/lib/site'

/** Keep commercial placements current without a redeploy. Expired sponsors drop within this window. */
export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const data = await getGetawaysLandingData()
  const coverImage = getawayCoverUrl(data.featured, 1200, 630)
  const ogImage = getawaysOgImage(coverImage)

  return {
    title: {
      absolute: data.seoTitle,
    },
    description: data.seoDescription,
    alternates: { canonical: '/getaways' },
    robots: { index: true, follow: true },
    openGraph: {
      ...OPEN_GRAPH_WEBSITE,
      title: data.seoTitle,
      description: data.seoDescription,
      url: `${SITE_URL}/getaways`,
      siteName: SITE_NAME,
      images: [{ url: ogImage }],
    },
    twitter: {
      title: data.seoTitle,
      description: data.seoDescription,
      images: [ogImage],
    },
  }
}

export default async function GetawaysPage({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string }>
}) {
  const params = await searchParams
  const data = await getGetawaysLandingData()
  const schemas = getawaysLandingJsonLd({
    title: data.seoTitle,
    description: data.seoDescription,
    items: data.posts.slice(0, 20).map((post) => ({
      name: post.title,
      url: `${SITE_URL}/getaways/${post.slug}`,
    })),
  })

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.collection) }}
      />
      <GetawaysLanding
        data={data}
        destinationFilter={params.destination?.trim() || null}
      />
    </>
  )
}

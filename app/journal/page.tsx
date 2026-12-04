import type { Metadata } from 'next'
import { Suspense } from 'react'
import { JournalIndex } from '@/components/JournalIndex'
import { getJournalLandingData } from '@/lib/sanity'
import { OPEN_GRAPH_WEBSITE, SITE_URL } from '@/lib/site'

/** Keep commercial placements current without a redeploy. Expired sponsors drop within this window. */
export const revalidate = 60

export const metadata: Metadata = {
  title: 'The Journal',
  description:
    'Your guide to discovering more of Newcastle. From places to eat and things to do, to local stories and guides worth keeping.',
  alternates: {
    canonical: '/journal',
  },
  openGraph: {
    ...OPEN_GRAPH_WEBSITE,
    title: 'The Journal',
    description:
      'Your guide to discovering more of Newcastle. From places to eat and things to do, to local stories and guides worth keeping.',
    url: `${SITE_URL}/journal`,
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default async function JournalPage() {
  const data = await getJournalLandingData()

  return (
    <Suspense fallback={<div className="min-h-[50vh] bg-[#faf9f6]" />}>
      <JournalIndex data={data} />
    </Suspense>
  )
}

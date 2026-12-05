import { notFound } from 'next/navigation'
import { GetawaysLanding } from '@/components/getaways/GetawaysLanding'
import {
  buildGetawaysFixtureLandingData,
  getawaysFixtureDestinationCovers,
} from '@/lib/getaways-fixtures'

export const dynamic = 'force-dynamic'

function isLocalHost(host: string | null) {
  if (!host) return false
  const hostname = host.split(':')[0]?.toLowerCase()
  return hostname === 'localhost' || hostname === '127.0.0.1'
}

export default async function GetawaysLandingFixturesPage({
  searchParams,
}: {
  searchParams: Promise<{ host?: string; destination?: string }>
}) {
  const params = await searchParams
  if (params.host && !isLocalHost(params.host)) notFound()

  const data = buildGetawaysFixtureLandingData()

  return (
    <GetawaysLanding
      data={data}
      destinationFilter={params.destination?.trim() || null}
      fixtureDestinationCovers={getawaysFixtureDestinationCovers}
      showFixtureBanner
    />
  )
}

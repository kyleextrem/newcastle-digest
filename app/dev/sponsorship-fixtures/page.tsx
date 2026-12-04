import { notFound } from 'next/navigation'
import { PaidContentDisclosure, SponsorshipPlacement } from '@/components/editorial/SponsorshipPlacement'
import { buildSponsorshipFixtureDemos } from '@/lib/sponsorship-fixtures'

export const dynamic = 'force-dynamic'

function isLocalHost(host: string | null) {
  if (!host) return false
  const hostname = host.split(':')[0]?.toLowerCase()
  return hostname === 'localhost' || hostname === '127.0.0.1'
}

export default async function SponsorshipFixturesPage({
  searchParams,
}: {
  searchParams: Promise<{ host?: string }>
}) {
  // Extra guard for static analysis; middleware already blocks non-local hosts.
  const params = await searchParams
  if (params.host && !isLocalHost(params.host)) notFound()

  const demos = buildSponsorshipFixtureDemos()

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-12 sm:px-6 md:px-8">
      <div className="mx-auto max-w-3xl">
        <p className="font-mono-main text-[10px] uppercase tracking-[0.28em] text-[#849bff]">
          Local fixtures only
        </p>
        <h1 className="mt-3 font-sans-main text-4xl font-black tracking-tight text-[#251f18]">
          Sponsorship component demos
        </h1>
        <p className="mt-4 font-sans-main text-base leading-relaxed text-[#251f18]/70">
          These cases use in-repo fixtures. Nothing here is written to production Sanity.
        </p>

        <div className="mt-10 space-y-12">
          {demos.map((demo) => (
            <section key={demo.id} className="border border-[#251f18]/10 bg-white px-5 py-6 sm:px-7">
              <p className="font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#849bff]">
                {demo.id}
              </p>
              <h2 className="mt-2 font-sans-main text-2xl font-black tracking-tight text-[#251f18]">
                {demo.title}
              </h2>
              <p className="mt-2 font-sans-main text-sm leading-relaxed text-[#251f18]/65">
                {demo.summary}
              </p>
              {demo.isPaidContent ? (
                <div className="mt-4">
                  <PaidContentDisclosure label={demo.paidContentLabel} />
                </div>
              ) : null}
              {demo.sponsorship ? (
                <SponsorshipPlacement
                  sponsorship={demo.sponsorship}
                  articleId={demo.articleId}
                  contentSection={demo.contentSection}
                />
              ) : (
                <p className="mt-6 rounded-lg border border-dashed border-[#251f18]/20 px-4 py-5 font-sans-main text-sm text-[#251f18]/55">
                  No active sponsorship rendered.
                </p>
              )}
              <p className="mt-4 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18]/40">
                Resolved campaign:{' '}
                {demo.sponsorship
                  ? `${demo.sponsorship.campaignId} · ${demo.sponsorship.source}`
                  : 'none'}
              </p>
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}

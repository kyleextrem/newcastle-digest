'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { trackSponsorClick, trackSponsorImpression } from '@/lib/analytics'
import { urlFor } from '@/lib/sanity'
import type { ActiveSponsorship } from '@/lib/sponsorship'

export function SponsorshipPlacement({
  sponsorship,
  articleId,
  contentSection,
  compact = false,
}: {
  sponsorship: ActiveSponsorship
  articleId: string
  contentSection: 'journal' | 'getaways'
  compact?: boolean
}) {
  const seen = useRef(false)

  useEffect(() => {
    if (seen.current) return
    if (typeof window === 'undefined') return
    if (typeof IntersectionObserver === 'undefined') {
      seen.current = true
      trackSponsorImpression({
        campaign_id: sponsorship.campaignId,
        sponsor_id: sponsorship.advertiserId,
        article_id: articleId,
        placement_type: sponsorship.placementType,
        content_section: contentSection,
      })
      return
    }

    const node = document.getElementById(`sponsor-${sponsorship.campaignId}-${articleId}`)
    if (!node) return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry?.isIntersecting || seen.current) return
        seen.current = true
        trackSponsorImpression({
          campaign_id: sponsorship.campaignId,
          sponsor_id: sponsorship.advertiserId,
          article_id: articleId,
          placement_type: sponsorship.placementType,
          content_section: contentSection,
        })
        observer.disconnect()
      },
      { threshold: 0.6 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [articleId, contentSection, sponsorship])

  const logoUrl = sponsorship.advertiserLogo
    ? urlFor(sponsorship.advertiserLogo).width(320).height(160).fit('max').url()
    : null
  const creativeUrl = sponsorship.creative
    ? urlFor(sponsorship.creative).width(1200).height(630).fit('crop').url()
    : null

  const onClick = () => {
    if (!sponsorship.ctaUrl) return
    trackSponsorClick({
      campaign_id: sponsorship.campaignId,
      sponsor_id: sponsorship.advertiserId,
      article_id: articleId,
      placement_type: sponsorship.placementType,
      content_section: contentSection,
      link_url: sponsorship.ctaUrl,
    })
  }

  if (compact) {
    return (
      <p
        id={`sponsor-${sponsorship.campaignId}-${articleId}`}
        className="font-mono-main text-[10px] uppercase tracking-widest text-[#251f18]/45"
      >
        Presented by {sponsorship.advertiserName}
      </p>
    )
  }

  return (
    <aside
      id={`sponsor-${sponsorship.campaignId}-${articleId}`}
      className="mx-auto my-10 max-w-3xl border border-[#251f18]/10 bg-white px-5 py-6 sm:px-7 sm:py-7"
      aria-label="Sponsorship"
    >
      <p className="font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#849bff]">
        {sponsorship.headline}
      </p>
      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          {logoUrl ? (
            <div className="relative mb-4 h-12 w-40">
              <Image
                src={logoUrl}
                alt={sponsorship.advertiserLogo?.alt || sponsorship.advertiserName}
                fill
                className="object-contain object-left"
                sizes="160px"
              />
            </div>
          ) : (
            <p className="font-sans-main text-xl font-black tracking-tight text-[#251f18]">
              {sponsorship.advertiserName}
            </p>
          )}
          {sponsorship.description ? (
            <p className="max-w-xl font-sans-main text-base leading-relaxed text-[#251f18]/70">
              {sponsorship.description}
            </p>
          ) : null}
        </div>
        {sponsorship.ctaUrl && sponsorship.ctaLabel ? (
          <a
            href={sponsorship.ctaUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={onClick}
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#849bff] px-5 py-3 font-mono-main text-[10px] uppercase tracking-widest text-white transition-colors hover:bg-[#251f18]"
          >
            {sponsorship.ctaLabel}
          </a>
        ) : null}
      </div>
      {creativeUrl ? (
        <div className="relative mt-5 aspect-[2/1] overflow-hidden bg-[#f5f4f0]">
          <Image
            src={creativeUrl}
            alt={sponsorship.creative?.alt || `${sponsorship.advertiserName} campaign`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 720px"
          />
        </div>
      ) : null}
    </aside>
  )
}

export function PaidContentDisclosure({ label }: { label?: string }) {
  return (
    <p className="font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#251f18]/55">
      {label?.trim() || 'Sponsored'}
    </p>
  )
}

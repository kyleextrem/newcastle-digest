'use client'

import Link from 'next/link'
import { trackGetawaysPartnershipCta } from '@/lib/analytics'
import type { CommercialCta } from '@/lib/sanity'

/** Quiet partnership strip — tourism / accommodation, not a loud sales block. */
export function GetawaysPartnershipCta({ cta }: { cta: CommercialCta }) {
  return (
    <section className="border-t border-[#251f18]/08 px-4 py-12 sm:px-6 md:px-8">
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 border-l-2 border-[#849bff] pl-5 md:flex-row md:items-center md:justify-between md:gap-8">
          <div className="max-w-2xl">
            <p className="font-sans-main text-xs font-medium uppercase tracking-[0.14em] text-[#3c4fa8]">
              Tourism and accommodation
            </p>
            <p className="mt-2 font-serif-main text-2xl tracking-tight text-[#251f18] md:text-3xl">
              Somewhere worth sharing?
            </p>
            <p className="mt-2 font-sans-main text-sm leading-relaxed text-[#251f18]/70 md:text-base">
              Introduce your accommodation, destination or tourism experience to a community of
              Newcastle locals looking for their next escape.
            </p>
          </div>
          <Link
            href={cta.href || '/work'}
            onClick={() => trackGetawaysPartnershipCta('getaways_landing_subtle')}
            className="shrink-0 font-sans-main text-sm font-semibold text-[#251f18] underline decoration-[#849bff] underline-offset-4 transition-colors hover:text-[#3c4fa8]"
          >
            Partner with Getaways →
          </Link>
        </div>
      </div>
    </section>
  )
}

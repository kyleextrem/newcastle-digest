'use client'

import Link from 'next/link'
import { trackGetawaysPartnershipCta, trackJournalAdvertisingCta } from '@/lib/analytics'
import type { CommercialCta } from '@/lib/sanity'

export function EditorialCommercialCta({
  cta,
  section,
}: {
  cta: CommercialCta
  section: 'journal' | 'getaways'
}) {
  const href = cta.href || '/work'

  return (
    <section className="border-t border-[#251f18]/10 px-4 py-14 sm:px-6 md:px-8 md:py-16">
      <div className="container mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <p className="font-mono-main text-[10px] uppercase tracking-[0.28em] text-[#849bff]">
            {section === 'getaways' ? 'Partner with Getaways' : 'Advertising'}
          </p>
          <h2 className="mt-3 font-sans-main text-3xl font-black tracking-tight text-[#251f18] md:text-4xl">
            {cta.heading}
          </h2>
          <p className="mt-4 max-w-2xl font-sans-main text-lg leading-relaxed text-[#251f18]/70">
            {cta.copy}
          </p>
          <Link
            href={href}
            onClick={() => {
              if (section === 'getaways') {
                trackGetawaysPartnershipCta('getaways_landing')
              } else {
                trackJournalAdvertisingCta('journal_landing')
              }
            }}
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#849bff] px-6 py-3 font-mono-main text-[10px] uppercase tracking-widest text-white transition-colors hover:bg-[#251f18]"
          >
            {cta.label}
          </Link>
        </div>
      </div>
    </section>
  )
}

'use client'

import Image from 'next/image'
import { GETAWAYS_READER_SUPPORT } from '@/lib/getaways-seo'
import type { JourneyMode } from './GetawayFinder'

const JOURNEYS: Array<{
  mode: JourneyMode
  kicker: string
  label: string
}> = [
  {
    mode: 'local',
    kicker: 'Stay local',
    label: 'Rediscover Newcastle',
  },
  {
    mode: 'drive',
    kicker: 'Hit the road',
    label: 'Somewhere worth the drive',
  },
  {
    mode: 'fly',
    kicker: 'Fly away',
    label: 'Depart from Newcastle',
  },
]

export function GetawaysDiscoveryHero({
  brandHeading,
  headline,
  activeMode,
  onSelect,
}: {
  brandHeading: string
  headline: string
  activeMode: JourneyMode | null
  onSelect: (mode: JourneyMode) => void
  support?: string
  post?: unknown
}) {
  return (
    <section className="relative min-h-[56svh] overflow-hidden bg-[#18181e] md:min-h-[64svh]">
      <Image
        src="/getaways/hero-merewether.jpg"
        alt="Merewether Beach, Newcastle"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[78%_42%]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#18181e]/92 via-[#18181e]/25 via-40% to-transparent" />

      <div className="relative z-10 flex min-h-[56svh] flex-col justify-end px-4 pb-0 pt-20 sm:px-6 md:min-h-[64svh] md:px-8">
        <div className="container mx-auto max-w-6xl">
          <p className="font-sans-main text-xs font-medium uppercase tracking-[0.16em] text-white drop-shadow-sm">
            Newcastle Digest
          </p>
          <h1 className="mt-2 font-sans-main text-5xl font-black uppercase tracking-tighter leading-[0.88] text-white drop-shadow-sm sm:text-6xl md:text-7xl lg:text-8xl">
            {brandHeading}
          </h1>
          <p className="mt-3 max-w-xl font-serif-main text-2xl leading-tight tracking-tight text-white drop-shadow-sm md:text-4xl">
            {headline}
          </p>
          <p className="mt-4 max-w-xl font-sans-main text-base leading-relaxed text-white drop-shadow-sm md:text-lg">
            {GETAWAYS_READER_SUPPORT}
          </p>

          <nav aria-label="Getaways" className="mt-8 grid border-t border-white/35 bg-[#18181e]/55 backdrop-blur-sm sm:grid-cols-3">
            {JOURNEYS.map((journey) => {
              const selected = activeMode === journey.mode
              return (
                <button
                  key={journey.mode}
                  id={`getaways-journey-${journey.mode}`}
                  type="button"
                  aria-pressed={selected}
                  aria-controls="where-to-next"
                  onClick={() => onSelect(journey.mode)}
                  className={`flex items-center gap-3 border-white/25 px-1 py-4 text-left transition-colors sm:border-l sm:px-5 first:sm:border-l-0 ${
                    selected ? 'text-white' : 'text-white/80 hover:text-white'
                  }`}
                >
                  <JourneyIcon mode={journey.mode} />
                  <span>
                    <span className="block font-sans-main text-xs font-semibold uppercase tracking-[0.14em] text-[#d5defe]">
                      {journey.kicker}
                    </span>
                    <span className="mt-0.5 block font-serif-main text-lg leading-tight text-white md:text-xl">
                      {journey.label}
                    </span>
                  </span>
                </button>
              )
            })}
          </nav>
        </div>
      </div>
    </section>
  )
}

function JourneyIcon({ mode }: { mode: JourneyMode }) {
  const common = 'h-5 w-5 shrink-0 text-white transition-transform group-hover:scale-110'
  switch (mode) {
    case 'local':
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
        </svg>
      )
    case 'drive':
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M4 15h16l-1.2-4.2A2 2 0 0 0 16.9 9H7.1a2 2 0 0 0-1.9 1.8L4 15Z" />
          <path d="M7.5 18.5h.01M16.5 18.5h.01M6 15v2.2M18 15v2.2" />
        </svg>
      )
    case 'fly':
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M3 16 21 8l-6.5 10.5L12 14l-2.5 4.5L3 16Z" />
        </svg>
      )
    default: {
      const unreachable: never = mode
      return unreachable
    }
  }
}

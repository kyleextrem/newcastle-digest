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
    <section className="relative min-h-[56svh] overflow-hidden bg-[#18181e] md:min-h-[66svh]">
      <Image
        src="/getaways/hero-merewether.jpg"
        alt="Merewether Beach, Newcastle"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[68%_40%] md:object-[78%_42%]"
      />

      {/* Mobile: tighter left wash so the narrow crop keeps sky/ocean bright. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 md:hidden"
        style={{
          background: `
            radial-gradient(
              150% 90% at 0% 100%,
              rgba(24, 24, 30, 0.86) 0%,
              rgba(24, 24, 30, 0.52) 34%,
              rgba(24, 24, 30, 0.14) 60%,
              transparent 80%
            ),
            linear-gradient(
              100deg,
              rgba(24, 24, 30, 0.72) 0%,
              rgba(24, 24, 30, 0.3) 36%,
              rgba(24, 24, 30, 0.06) 60%,
              transparent 78%
            ),
            linear-gradient(
              to top,
              rgba(24, 24, 30, 0.5) 0%,
              rgba(24, 24, 30, 0.12) 40%,
              transparent 68%
            )
          `,
        }}
      />

      {/* Desktop: broader bottom-left directional wash; clear top-right. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden md:block"
        style={{
          background: `
            radial-gradient(
              120% 100% at 0% 100%,
              rgba(24, 24, 30, 0.9) 0%,
              rgba(24, 24, 30, 0.68) 28%,
              rgba(24, 24, 30, 0.28) 55%,
              rgba(24, 24, 30, 0.06) 74%,
              transparent 88%
            ),
            linear-gradient(
              118deg,
              rgba(24, 24, 30, 0.82) 0%,
              rgba(24, 24, 30, 0.48) 26%,
              rgba(24, 24, 30, 0.16) 48%,
              rgba(24, 24, 30, 0.04) 66%,
              transparent 82%
            ),
            linear-gradient(
              to top,
              rgba(24, 24, 30, 0.58) 0%,
              rgba(24, 24, 30, 0.2) 36%,
              transparent 68%
            )
          `,
        }}
      />

      <div className="relative z-10 flex min-h-[56svh] flex-col justify-end px-4 pb-0 pt-28 sm:px-6 md:min-h-[66svh] md:px-8 md:pt-32">
        <div className="container mx-auto max-w-6xl">
          <div className="relative max-w-2xl pb-11 md:pb-14">
            {/* Soft local atmosphere behind copy — elliptical, not a hard panel. */}
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-x-6 -top-14 -bottom-2 md:hidden"
              style={{
                background: `
                  radial-gradient(
                    150% 130% at 0% 52%,
                    rgba(24, 24, 30, 0.93) 0%,
                    rgba(24, 24, 30, 0.72) 32%,
                    rgba(24, 24, 30, 0.38) 56%,
                    rgba(24, 24, 30, 0.12) 76%,
                    transparent 90%
                  )
                `,
              }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-x-10 -top-12 bottom-2 hidden md:block"
              style={{
                background: `
                  radial-gradient(
                    115% 125% at 4% 50%,
                    rgba(24, 24, 30, 0.82) 0%,
                    rgba(24, 24, 30, 0.48) 38%,
                    rgba(24, 24, 30, 0.16) 68%,
                    transparent 88%
                  )
                `,
              }}
            />
            <div
              className="relative"
              style={{
                textShadow:
                  '0 1px 1px rgba(24, 24, 30, 0.28), 0 0 28px rgba(24, 24, 30, 0.22)',
              }}
            >
              <p className="font-sans-main text-xs font-semibold uppercase tracking-[0.16em] text-white md:text-[0.8125rem]">
                Newcastle Digest
              </p>
              <h1 className="mt-3 font-sans-main text-5xl font-black uppercase tracking-tighter leading-[0.88] text-white sm:text-6xl md:text-7xl lg:text-8xl">
                {brandHeading}
              </h1>
              <p className="mt-4 max-w-xl font-serif-main text-[1.75rem] leading-[1.28] tracking-tight text-white md:mt-5 md:text-[2.35rem] md:leading-[1.22]">
                {headline}
              </p>
              <p className="mt-5 max-w-[20.5rem] font-sans-main text-[1.0625rem] font-medium leading-[1.7] text-white sm:max-w-xl md:mt-6 md:text-lg md:leading-[1.75]">
                {GETAWAYS_READER_SUPPORT}
              </p>
            </div>
          </div>

          <nav
            aria-label="Getaways"
            className="grid border-t border-white/55 bg-[#18181e]/92 sm:grid-cols-3"
          >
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
                  className={`flex min-h-[5.5rem] items-center gap-4 border-white/20 px-5 py-6 text-left transition-colors sm:min-h-[5.75rem] sm:border-l sm:px-8 sm:py-7 first:sm:border-l-0 ${
                    selected
                      ? 'bg-white/12 text-white'
                      : 'text-white hover:bg-white/8'
                  }`}
                >
                  <JourneyIcon mode={journey.mode} />
                  <span>
                    <span className="block font-sans-main text-[0.6875rem] font-semibold uppercase tracking-[0.15em] text-[#d5defe]">
                      {journey.kicker}
                    </span>
                    <span className="mt-1.5 block font-serif-main text-[1.125rem] leading-snug text-white md:text-xl">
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
  const common = 'h-5 w-5 shrink-0 text-white'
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

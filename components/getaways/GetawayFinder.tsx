'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  DURATION_BUCKET_OPTIONS,
  DRIVE_TIME_OPTIONS,
  ESCAPE_CATEGORIES,
  discoveryArticleHref,
  discoveryCategory,
  filterGetaways,
  tripTypeLabel,
  type DriveTimeFilter,
  type DurationBucket,
  type EscapeCategoryId,
} from '@/lib/getaways-discovery'
import {
  FLIGHT_DURATION_OPTIONS,
  FLIGHTS_PAGE_PATH,
  filterFlightDestinations,
  flightServiceLabel,
  type FlightDestinationView,
  type FlightDurationFilter,
  type FlightScope,
} from '@/lib/getaways-flights'
import { getawayCoverUrl, getawayImageUrl } from '@/lib/getaways-media'
import {
  trackGetawaysCategorySelect,
  trackGetawaysFinderInteract,
  trackGetawaysFinderResults,
  trackGetawaysFlightDestinationClick,
} from '@/lib/analytics'
import type { JournalPost } from '@/lib/sanity'

export type TransportMode = 'all' | 'local' | 'drive' | 'fly'
export type JourneyMode = Exclude<TransportMode, 'all'>

const JOURNEY_COPY: Record<JourneyMode, { eyebrow: string; heading: string }> = {
  local: { eyebrow: 'Stay local', heading: 'Rediscover Newcastle' },
  drive: { eyebrow: 'Hit the road', heading: 'Somewhere worth the drive' },
  fly: { eyebrow: 'Fly away', heading: 'Depart from Newcastle' },
}

export function GetawayFinder({
  mode,
  posts,
  flightDestinations = [],
  initialCategory = 'any',
  availableCategories,
  onClose,
}: {
  mode: JourneyMode
  posts: JournalPost[]
  flightDestinations?: FlightDestinationView[]
  initialCategory?: EscapeCategoryId | 'any'
  availableCategories: EscapeCategoryId[]
  onClose: () => void
}) {
  const transportMode = mode
  const panelRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [maxDriveMinutes, setMaxDriveMinutes] = useState<DriveTimeFilter>(999)
  const [duration, setDuration] = useState<DurationBucket | 'any'>('any')
  const [category, setCategory] = useState<EscapeCategoryId | 'any'>(initialCategory)
  const [maxFlightMinutes, setMaxFlightMinutes] = useState<FlightDurationFilter>(999)
  const [flightScope, setFlightScope] = useState<FlightScope | 'any'>('any')
  const [nonStopOnly, setNonStopOnly] = useState(false)
  const lastResultsKey = useRef('')

  useEffect(() => {
    setCategory(initialCategory)
  }, [initialCategory])

  useEffect(() => {
    closeRef.current?.focus()
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [mode])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const articleResults = useMemo(() => {
    if (transportMode === 'fly') return []
    if (transportMode === 'local') {
      return filterGetaways(posts, {
        maxDriveMinutes: 0,
        duration,
        category,
      })
    }
    return filterGetaways(posts, {
      maxDriveMinutes: maxDriveMinutes === 0 ? 999 : maxDriveMinutes,
      duration,
      category,
    }).filter((post) => {
      // Road trip mode focuses on leaving town; keep stay-local journal out unless needed.
      if (post.section === 'journal' || post.travel?.driveMinutes === 0) return false
      return true
    })
  }, [posts, transportMode, maxDriveMinutes, duration, category])

  const flightResults = useMemo(() => {
    if (transportMode !== 'fly') return []
    return filterFlightDestinations(flightDestinations, {
      maxFlightMinutes,
      scope: flightScope,
      nonStopOnly,
      category,
    })
  }, [flightDestinations, transportMode, maxFlightMinutes, flightScope, nonStopOnly, category])

  const visibleArticles = transportMode === 'fly' ? [] : articleResults
  const visibleFlights = transportMode === 'fly' ? flightResults : []
  const journey = JOURNEY_COPY[transportMode]

  const resultsCount = articleResults.length + flightResults.length

  useEffect(() => {
    const key = `${transportMode}|${maxDriveMinutes}|${duration}|${category}|${maxFlightMinutes}|${flightScope}|${nonStopOnly}|${resultsCount}`
    if (key === lastResultsKey.current) return
    lastResultsKey.current = key
    trackGetawaysFinderResults({
      drive_time: transportMode === 'fly' ? maxFlightMinutes : maxDriveMinutes,
      duration: transportMode === 'fly' ? flightScope : duration,
      category,
      results_count: resultsCount,
    })
  }, [
    transportMode,
    maxDriveMinutes,
    duration,
    category,
    maxFlightMinutes,
    flightScope,
    nonStopOnly,
    resultsCount,
  ])

  const categoryOptions = ESCAPE_CATEGORIES.filter(
    (item) => availableCategories.includes(item.id) || category === item.id,
  )

  const driveOptions = DRIVE_TIME_OPTIONS.filter((option) => option.value !== 0)

  return (
    <section
      ref={panelRef}
      id="getaway-finder"
      tabIndex={-1}
      aria-labelledby="getaway-finder-heading"
      className="scroll-mt-24 border-y border-[#251f18]/08 bg-[#f3f1eb] px-4 py-8 outline-none sm:px-6 md:px-8 md:py-10"
    >
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-sans-main text-xs font-medium uppercase tracking-[0.14em] text-[#3c4fa8]">
              {journey.eyebrow}
            </p>
            <h2 id="getaway-finder-heading" className="mt-2 font-serif-main text-3xl tracking-tight text-[#251f18] md:text-4xl">
              {journey.heading}
            </h2>
            <p className="mt-2 font-sans-main text-sm text-[#251f18]/70">
              {resultsCount}{' '}
              {transportMode === 'fly'
                ? resultsCount === 1
                  ? 'destination'
                  : 'destinations'
                : resultsCount === 1
                  ? 'guide'
                  : 'guides'}
              {transportMode === 'fly' ? (
                <>
                  {' '}
                  ·{' '}
                  <Link href={FLIGHTS_PAGE_PATH} className="font-semibold text-[#3c4fa8] underline underline-offset-4">
                    Full flight directory
                  </Link>
                </>
              ) : null}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="shrink-0 border border-[#251f18]/20 bg-white px-4 py-2.5 font-sans-main text-sm font-semibold text-[#251f18] transition-colors hover:border-[#251f18]"
          >
            Back to browsing
          </button>
        </div>

        <div className="mt-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end lg:gap-x-8">
              {transportMode === 'drive' ? (
                <FilterGroup label="Maximum drive from Newcastle">
                  <div className="flex flex-wrap gap-2">
                    {driveOptions.map((option) => (
                      <FilterChip
                        key={option.value}
                        active={maxDriveMinutes === option.value}
                        onClick={() => {
                          setMaxDriveMinutes(option.value)
                          trackGetawaysFinderInteract({
                            filter_name: 'drive_time',
                            filter_value: option.value,
                          })
                        }}
                      >
                        {option.label}
                      </FilterChip>
                    ))}
                  </div>
                </FilterGroup>
              ) : null}

              {transportMode === 'fly' ? (
                <>
                  <FilterGroup label="Maximum flight duration">
                    <div className="flex flex-wrap gap-2">
                      {FLIGHT_DURATION_OPTIONS.map((option) => (
                        <FilterChip
                          key={option.value}
                          active={maxFlightMinutes === option.value}
                          onClick={() => {
                            setMaxFlightMinutes(option.value)
                            trackGetawaysFinderInteract({
                              filter_name: 'drive_time',
                              filter_value: option.value,
                            })
                          }}
                        >
                          {option.label}
                        </FilterChip>
                      ))}
                    </div>
                  </FilterGroup>
                  <FilterGroup label="Domestic or international">
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { value: 'any', label: 'Any' },
                          { value: 'domestic', label: 'Domestic' },
                          { value: 'international', label: 'International' },
                        ] as const
                      ).map((option) => (
                        <FilterChip
                          key={option.value}
                          active={flightScope === option.value}
                          onClick={() => setFlightScope(option.value)}
                        >
                          {option.label}
                        </FilterChip>
                      ))}
                    </div>
                  </FilterGroup>
                  <FilterGroup label="Service">
                    <div className="flex flex-wrap gap-2">
                      <FilterChip active={!nonStopOnly} onClick={() => setNonStopOnly(false)}>
                        All services
                      </FilterChip>
                      <FilterChip active={nonStopOnly} onClick={() => setNonStopOnly(true)}>
                        Non-stop only
                      </FilterChip>
                    </div>
                  </FilterGroup>
                </>
              ) : null}

              {transportMode === 'local' || transportMode === 'drive' ? (
                <FilterGroup label="Duration">
                  <div className="flex flex-wrap gap-2">
                    <FilterChip
                      active={duration === 'any'}
                      onClick={() => {
                        setDuration('any')
                        trackGetawaysFinderInteract({
                          filter_name: 'duration',
                          filter_value: 'any',
                        })
                      }}
                    >
                      Any
                    </FilterChip>
                    {DURATION_BUCKET_OPTIONS.map((option) => (
                      <FilterChip
                        key={option.value}
                        active={duration === option.value}
                        onClick={() => {
                          setDuration(option.value)
                          trackGetawaysFinderInteract({
                            filter_name: 'duration',
                            filter_value: option.value,
                          })
                        }}
                      >
                        {option.label}
                      </FilterChip>
                    ))}
                  </div>
                </FilterGroup>
              ) : null}

              <FilterGroup label="Getaway type">
                <div className="flex flex-wrap gap-2">
                  <FilterChip
                    active={category === 'any'}
                    onClick={() => {
                      setCategory('any')
                      trackGetawaysFinderInteract({
                        filter_name: 'category',
                        filter_value: 'any',
                      })
                      trackGetawaysCategorySelect({
                        category_id: 'any',
                        placement: 'finder',
                      })
                    }}
                  >
                    Any
                  </FilterChip>
                  {(transportMode === 'fly' ? ESCAPE_CATEGORIES : categoryOptions).map((option) => (
                    <FilterChip
                      key={option.id}
                      active={category === option.id}
                      onClick={() => {
                        setCategory(option.id)
                        trackGetawaysFinderInteract({
                          filter_name: 'category',
                          filter_value: option.id,
                        })
                        trackGetawaysCategorySelect({
                          category_id: option.id,
                          placement: 'finder',
                        })
                      }}
                    >
                      {option.label}
                    </FilterChip>
                  ))}
                </div>
              </FilterGroup>
              </div>
            </div>

            {visibleArticles.length + visibleFlights.length > 0 ? (
              <ul className="mt-6 grid gap-3 md:grid-cols-2">
                {visibleArticles.map((post) => (
                  <ArticleFinderResult key={post._id} post={post} />
                ))}
                {[...visibleFlights]
                  .sort(
                    (left, right) =>
                      Number(Boolean(right.relatedGuideHref)) - Number(Boolean(left.relatedGuideHref)),
                  )
                  .map((destination) => (
                    <FlightFinderResult key={destination.id} destination={destination} />
                  ))}
              </ul>
            ) : (
              <EmptyState
                onClose={onClose}
                showFlights={transportMode === 'fly'}
                onClear={() => {
                  setMaxDriveMinutes(999)
                  setMaxFlightMinutes(999)
                  setDuration('any')
                  setCategory('any')
                  setFlightScope('any')
                  setNonStopOnly(false)
                }}
              />
            )}
      </div>
    </section>
  )
}

function EmptyState({
  onClose,
  onClear,
  showFlights,
}: {
  onClose: () => void
  onClear: () => void
  showFlights: boolean
}) {
  return (
    <div className="mt-6 border border-[#251f18]/10 bg-[#faf9f6] px-6 py-10">
      <p className="font-sans-main text-lg text-[#251f18]/70">Nothing matches these filters yet.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onClear}
          className="border border-[#251f18] bg-[#251f18] px-4 py-2.5 font-sans-main text-sm font-semibold text-white"
        >
          Clear filters
        </button>
        <button
          type="button"
          onClick={onClose}
          className="border border-[#251f18]/20 px-4 py-2.5 font-sans-main text-sm font-semibold text-[#251f18]"
        >
          Back to browsing
        </button>
        {showFlights ? (
          <Link
            href={FLIGHTS_PAGE_PATH}
            className="border border-[#251f18]/20 px-4 py-2.5 font-sans-main text-sm font-semibold text-[#251f18]"
          >
            Full flight directory
          </Link>
        ) : null}
      </div>
    </div>
  )
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 font-sans-main text-xs font-medium uppercase tracking-[0.12em] text-[#251f18]/55">
        {label}
      </p>
      {children}
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-11 border px-4 py-2.5 font-sans-main text-sm font-medium transition-colors ${
        active
          ? 'border-[#251f18] bg-[#251f18] text-white'
          : 'border-[#251f18]/15 bg-transparent text-[#251f18] hover:border-[#251f18]/40'
      }`}
    >
      {children}
    </button>
  )
}

function ArticleFinderResult({ post }: { post: JournalPost }) {
  const imageUrl = getawayCoverUrl(post, 320, 240)
  const href = discoveryArticleHref(post)
  const isJournal = post.section !== 'getaways'
  const category = discoveryCategory(post)
  const tripLabel = category
    ? tripTypeLabel(category)
    : post.tripType
      ? tripTypeLabel(post.tripType)
      : null
  const meta = [
    isJournal ? 'Journal' : null,
    post.destination?.title || post.travel?.destinationName,
    tripLabel,
    post.travel?.driveTimeFromNewcastle,
  ].filter(Boolean)

  return (
    <li>
      <Link
        href={href}
        className="group grid grid-cols-[112px_minmax(0,1fr)] gap-4 border border-[#251f18]/08 bg-white p-3 transition-colors hover:border-[#849bff] sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-5 sm:p-4"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-[#e8e4db]">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={post.coverImage?.alt || post.title}
              fill
              sizes="148px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : null}
        </div>
        <div className="min-w-0 self-center">
          <h3 className="font-sans-main text-xl font-black uppercase tracking-tighter leading-tight text-[#251f18] transition-colors group-hover:text-[#849bff] sm:text-2xl">
            {post.title}
          </h3>
          {meta.length ? (
            <p className="mt-2 font-sans-main text-sm text-[#3c4fa8]">
              {meta.join(' · ')}
            </p>
          ) : null}
        </div>
      </Link>
    </li>
  )
}

function FlightFinderResult({ destination }: { destination: FlightDestinationView }) {
  const imageUrl = getawayImageUrl(destination.image, 320, 240) || destination.coverFallbackUrl
  const guideHref = destination.relatedGuideHref
  const href = guideHref || `${FLIGHTS_PAGE_PATH}#${destination.slug}`
  const title = guideHref && destination.relatedGuideTitle ? destination.relatedGuideTitle : destination.title
  const service =
    destination.serviceType === 'via-stop' && destination.viaAirportName
      ? `Via ${destination.viaAirportName}`
      : flightServiceLabel(destination.serviceType)
  const duration =
    destination.serviceType === 'via-stop'
      ? destination.flightDurationLabel.replace(/\s*\(via [^)]+\)/i, '')
      : destination.flightDurationLabel

  return (
    <li>
      <Link
        href={href}
        onClick={() =>
          trackGetawaysFlightDestinationClick({
            destination_slug: destination.slug,
            destination_iata: destination.iata,
            placement: guideHref ? 'finder_guide' : 'finder',
          })
        }
        className={`group grid gap-4 border border-[#251f18]/08 bg-white p-3 transition-colors hover:border-[#849bff] sm:gap-5 sm:p-4 ${
          imageUrl ? 'grid-cols-[112px_minmax(0,1fr)] sm:grid-cols-[148px_minmax(0,1fr)]' : 'grid-cols-1'
        }`}
      >
        {imageUrl ? (
          <div className="relative aspect-[4/3] overflow-hidden bg-[#e8e4db]">
            <Image
              src={imageUrl}
              alt={destination.title}
              fill
              sizes="148px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        ) : null}
        <div className="min-w-0 self-center">
          {guideHref ? (
            <p className="mb-1 font-sans-main text-xs font-medium uppercase tracking-[0.12em] text-[#3c4fa8]">
              Getaways guide · {destination.title}
            </p>
          ) : null}
          <h3 className="font-sans-main text-xl font-black uppercase tracking-tighter leading-tight text-[#251f18] transition-colors group-hover:text-[#849bff] sm:text-2xl">
            {title}
          </h3>
          <p className="mt-2 font-sans-main text-sm text-[#3c4fa8]">
            {[service, duration, destination.seasonal ? 'Seasonal' : null].filter(Boolean).join(' · ')}
          </p>
        </div>
      </Link>
    </li>
  )
}

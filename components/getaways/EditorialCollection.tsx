'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  DURATION_BUCKET_OPTIONS,
  DRIVE_TIME_OPTIONS,
  ESCAPE_CATEGORIES,
  discoveryArticleHref,
  discoveryCategory,
  filterGetaways,
  inferDurationBucket,
  tripTypeLabel,
  type DriveTimeFilter,
  type DurationBucket,
  type EscapeCategoryId,
} from '@/lib/getaways-discovery'
import { editorialGridClass, editorialSlots } from '@/lib/getaways-editorial-layout'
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
  trackGetawaysTransportModeSelect,
} from '@/lib/analytics'
import { TRIP_TYPE_LABELS, type JournalPost } from '@/lib/sanity'

export type CollectionMode = 'all' | 'local' | 'drive' | 'fly'

const MODES: Array<{ value: CollectionMode; label: string }> = [
  { value: 'all', label: 'All getaways' },
  { value: 'local', label: 'Stay local' },
  { value: 'drive', label: 'Road trips' },
  { value: 'fly', label: 'Fly away' },
]

export function EditorialCollection({
  posts,
  flightDestinations,
  featuredId,
  mode,
  category,
  onModeChange,
  onCategoryChange,
}: {
  posts: JournalPost[]
  flightDestinations: FlightDestinationView[]
  featuredId?: string | null
  mode: CollectionMode
  category: EscapeCategoryId | 'any'
  onModeChange: (mode: CollectionMode) => void
  onCategoryChange: (category: EscapeCategoryId | 'any') => void
}) {
  const [maxDriveMinutes, setMaxDriveMinutes] = useState<DriveTimeFilter>(999)
  const [duration, setDuration] = useState<DurationBucket | 'any'>('any')
  const [maxFlightMinutes, setMaxFlightMinutes] = useState<FlightDurationFilter>(999)
  const [flightScope, setFlightScope] = useState<FlightScope | 'any'>('any')
  const [nonStopOnly, setNonStopOnly] = useState(false)
  const lastResultsKey = useRef('')

  const flyGuideSlugs = useMemo(() => {
    const slugs = new Set<string>()
    for (const destination of flightDestinations) {
      const href = destination.relatedGuideHref
      if (!href) continue
      const slug = href.split('/').filter(Boolean).pop()
      if (slug) slugs.add(slug)
    }
    return slugs
  }, [flightDestinations])

  const getawayPosts = useMemo(
    () => posts.filter((post) => post.section === 'getaways' && post._id !== featuredId),
    [posts, featuredId],
  )

  const articlePool = useMemo(() => {
    if (mode === 'fly') {
      return getawayPosts.filter((post) => flyGuideSlugs.has(post.slug))
    }
    if (mode === 'local') {
      return filterGetaways(posts, { maxDriveMinutes: 0, duration: 'any', category: 'any' })
    }
    if (mode === 'drive') {
      return getawayPosts.filter((post) => !flyGuideSlugs.has(post.slug) && post.travel?.driveMinutes !== 0)
    }
    return getawayPosts
  }, [mode, posts, getawayPosts, flyGuideSlugs])

  const articles = useMemo(() => {
    return filterGetaways(articlePool, {
      maxDriveMinutes: mode === 'drive' ? maxDriveMinutes : 999,
      duration: mode === 'fly' ? 'any' : duration,
      category,
    })
  }, [articlePool, mode, maxDriveMinutes, duration, category])

  const flights = useMemo(() => {
    if (mode !== 'fly') return []
    return filterFlightDestinations(flightDestinations, {
      maxFlightMinutes,
      scope: flightScope,
      nonStopOnly,
      category,
    }).filter((destination) => {
      const slug = destination.relatedGuideHref?.split('/').filter(Boolean).pop()
      return !slug || !articles.some((post) => post.slug === slug)
    })
  }, [mode, flightDestinations, maxFlightMinutes, flightScope, nonStopOnly, category, articles])

  const photographedFlights = flights.filter(
    (destination) => getawayImageUrl(destination.image, 1200, 900) || destination.coverFallbackUrl,
  )
  const textFlights = flights.filter((destination) => !photographedFlights.includes(destination))
  const storyCount = articles.length + photographedFlights.length

  useEffect(() => {
    const key = `${mode}|${maxDriveMinutes}|${duration}|${category}|${maxFlightMinutes}|${flightScope}|${nonStopOnly}|${storyCount + textFlights.length}`
    if (key === lastResultsKey.current) return
    lastResultsKey.current = key
    trackGetawaysFinderResults({
      drive_time: mode === 'fly' ? maxFlightMinutes : maxDriveMinutes,
      duration: mode === 'fly' ? flightScope : duration,
      category,
      results_count: storyCount + textFlights.length,
    })
  }, [mode, maxDriveMinutes, duration, category, maxFlightMinutes, flightScope, nonStopOnly, storyCount, textFlights.length])

  const durationOptions = DURATION_BUCKET_OPTIONS.filter((option) =>
    articlePool.some((post) => inferPresent(post, option.value)),
  )
  const driveOptions = DRIVE_TIME_OPTIONS.filter((option) => option.value !== 0 && option.value !== 999)
  const driveVaries =
    new Set(articlePool.map((post) => post.travel?.driveTimeFromNewcastle || post.travel?.driveMinutes || '')).size > 1
  const categoryOptions = ESCAPE_CATEGORIES.filter((item) =>
    articlePool.some((post) => discoveryCategory(post) === item.id) ||
    (mode === 'fly' && flightDestinations.some((destination) => destination.escapeCategories?.includes(item.id))),
  )

  const slots = editorialSlots(storyCount)
  const stories = [
    ...articles.map((post) => ({ kind: 'article' as const, post })),
    ...photographedFlights.map((destination) => ({ kind: 'flight' as const, destination })),
  ]

  return (
    <section id="where-to-next" className="scroll-mt-24 px-4 py-10 sm:px-6 md:px-8 md:py-14">
      <div className="container mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <h2 className="font-serif-main text-4xl tracking-tight text-[#251f18] md:text-5xl">Where to next?</h2>
        </div>

        <div className="mt-6 border-y border-[#251f18]/10">
          <div role="tablist" aria-label="Getaway collection" className="flex gap-1 overflow-x-auto py-3">
            {MODES.map((item) => {
              const selected = mode === item.value
              return (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    onModeChange(item.value)
                    trackGetawaysTransportModeSelect({ transport_mode: item.value, placement: 'collection' })
                  }}
                  className={`shrink-0 px-3 py-2 font-sans-main text-sm font-semibold transition-colors ${
                    selected ? 'bg-[#251f18] text-white' : 'text-[#251f18] hover:bg-[#251f18]/5'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          {mode === 'drive' && driveVaries ? (
            <FilterRow label="Distance">
              <Chip
                active={maxDriveMinutes === 999}
                onClick={() => {
                  setMaxDriveMinutes(999)
                  trackGetawaysFinderInteract({ filter_name: 'drive_time', filter_value: 999 })
                }}
              >
                Any distance
              </Chip>
              {driveOptions.map((option) => (
                <Chip
                  key={option.value}
                  active={maxDriveMinutes === option.value}
                  onClick={() => {
                    setMaxDriveMinutes(option.value)
                    trackGetawaysFinderInteract({ filter_name: 'drive_time', filter_value: option.value })
                  }}
                >
                  {option.label}
                </Chip>
              ))}
            </FilterRow>
          ) : null}

          {mode !== 'fly' && durationOptions.length > 1 ? (
            <FilterRow label="Duration">
              <Chip active={duration === 'any'} onClick={() => setDuration('any')}>
                Any
              </Chip>
              {durationOptions.map((option) => (
                <Chip key={option.value} active={duration === option.value} onClick={() => setDuration(option.value)}>
                  {option.label}
                </Chip>
              ))}
            </FilterRow>
          ) : null}

          {categoryOptions.length > 1 ? (
            <FilterRow label="Type">
              <Chip
                active={category === 'any'}
                onClick={() => {
                  onCategoryChange('any')
                  trackGetawaysCategorySelect({ category_id: 'any', placement: 'finder' })
                }}
              >
                Any
              </Chip>
              {categoryOptions.map((option) => (
                <Chip
                  key={option.id}
                  active={category === option.id}
                  onClick={() => {
                    onCategoryChange(option.id)
                    trackGetawaysFinderInteract({ filter_name: 'category', filter_value: option.id })
                    trackGetawaysCategorySelect({ category_id: option.id, placement: 'finder' })
                  }}
                >
                  {option.label}
                </Chip>
              ))}
            </FilterRow>
          ) : null}

          {mode === 'fly' ? (
            <FilterRow label="Flight">
              {FLIGHT_DURATION_OPTIONS.map((option) => (
                <Chip key={option.value} active={maxFlightMinutes === option.value} onClick={() => setMaxFlightMinutes(option.value)}>
                  {option.label}
                </Chip>
              ))}
              <Chip active={flightScope === 'domestic'} onClick={() => setFlightScope(flightScope === 'domestic' ? 'any' : 'domestic')}>
                Domestic
              </Chip>
              <Chip active={flightScope === 'international'} onClick={() => setFlightScope(flightScope === 'international' ? 'any' : 'international')}>
                International
              </Chip>
              <Chip active={nonStopOnly} onClick={() => setNonStopOnly((value) => !value)}>
                Non-stop only
              </Chip>
            </FilterRow>
          ) : null}
        </div>

        {mode === 'all' && category === 'any' ? <CollectionStrip posts={getawayPosts} onSelect={onCategoryChange} /> : null}

        {storyCount > 0 ? (
          <div className={`mt-8 ${editorialGridClass(storyCount)}`}>
            {stories.map((story, index) => {
              const slot = slots[index] || 'standard'
              if (story.kind === 'article') {
                return <ArticleCard key={story.post._id} post={story.post} slot={slot} />
              }
              return <FlightCard key={story.destination.id} destination={story.destination} slot={slot} />
            })}
          </div>
        ) : textFlights.length === 0 ? (
          <p className="mt-8 font-sans-main text-base text-[#251f18]/70">Nothing matches these filters yet.</p>
        ) : null}

        {textFlights.length > 0 ? (
          <ul className="mt-8 divide-y divide-[#251f18]/10 border-y border-[#251f18]/10">
            {textFlights.map((destination) => (
              <li key={destination.id}>
                <FlightCard destination={destination} slot="compact" plain />
              </li>
            ))}
          </ul>
        ) : null}

        {mode === 'fly' ? (
          <p className="mt-6 font-sans-main text-sm text-[#251f18]/70">
            <Link href={FLIGHTS_PAGE_PATH} className="font-semibold text-[#3c4fa8] underline underline-offset-4">
              See every flight from Newcastle
            </Link>
            <span> · Confirm schedules with the airline.</span>
          </p>
        ) : null}
      </div>
    </section>
  )
}

function inferPresent(post: JournalPost, bucket: DurationBucket) {
  return inferDurationBucket(post) === bucket
}

function CollectionStrip({
  posts,
  onSelect,
}: {
  posts: JournalPost[]
  onSelect: (category: EscapeCategoryId) => void
}) {
  const collections = ESCAPE_CATEGORIES.map((category) => {
    const matching = posts.filter(
      (post) => discoveryCategory(post) === category.id && Boolean(getawayCoverUrl(post, 800, 600)),
    )
    return { category, post: matching[0], count: matching.length }
  }).filter((item) => item.count >= 2 && item.post)

  if (collections.length < 2) return null

  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {collections.map(({ category, post }) => {
        const imageUrl = post ? getawayCoverUrl(post, 800, 600) : null
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category.id)}
            className="group relative block min-h-[180px] overflow-hidden bg-[#e8e4db] text-left"
          >
            {imageUrl ? (
              <Image src={imageUrl} alt="" fill sizes="25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            ) : null}
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#18181e]/80 to-transparent p-4 font-serif-main text-2xl text-white">
              {category.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border-t border-[#251f18]/10 py-3 sm:flex-row sm:items-center">
      <p className="w-24 shrink-0 font-sans-main text-xs font-medium uppercase tracking-[0.12em] text-[#3c4fa8]">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

function Chip({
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
      aria-pressed={active}
      onClick={onClick}
      className={`border px-3 py-1.5 font-sans-main text-sm transition-colors ${
        active ? 'border-[#251f18] bg-[#251f18] text-white' : 'border-[#251f18]/15 text-[#251f18] hover:border-[#251f18]/40'
      }`}
    >
      {children}
    </button>
  )
}

function articleMeta(post: JournalPost) {
  const category = discoveryCategory(post)
  const trip = category ? tripTypeLabel(category) : post.tripType ? TRIP_TYPE_LABELS[post.tripType] || post.tripType : null
  return [post.destination?.title || post.travel?.destinationName, trip, post.travel?.driveTimeFromNewcastle]
    .filter(Boolean)
    .join(' · ')
}

function partnerLabel(post: JournalPost) {
  if (post.contentKind === 'sponsored-feature' || post.isPaidContent) {
    return post.paidContentLabel || 'Partner feature'
  }
  return null
}

function ArticleCard({ post, slot }: { post: JournalPost; slot: 'feature' | 'overlay' | 'standard' | 'compact' }) {
  const imageUrl = getawayCoverUrl(post, slot === 'compact' ? 800 : 1400, 1000)
  const href = discoveryArticleHref(post)
  const meta = articleMeta(post)
  const partner = partnerLabel(post)

  if (slot === 'feature') {
    return (
      <Link href={href} className="group grid items-center gap-6 md:grid-cols-12 md:gap-10">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#e8e4db] md:col-span-7">
          {imageUrl ? <Cover src={imageUrl} alt={post.coverImage?.alt || post.title} /> : null}
        </div>
        <div className="md:col-span-5">
          <CardCopy title={post.title} meta={meta} excerpt={post.excerpt} partner={partner} large />
        </div>
      </Link>
    )
  }

  if (slot === 'overlay' && imageUrl) {
    return (
      <Link href={href} className="group relative block min-h-[320px] overflow-hidden bg-[#18181e] md:col-span-2 md:min-h-[420px]">
        <Cover src={imageUrl} alt={post.coverImage?.alt || post.title} />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#18181e]/90 via-[#18181e]/40 to-transparent p-6">
          {meta ? <p className="font-sans-main text-sm text-white/80">{meta}</p> : null}
          <h3 className="mt-2 font-sans-main text-3xl font-black uppercase tracking-tighter text-white">{post.title}</h3>
        </div>
      </Link>
    )
  }

  return (
    <Link href={href} className="group block">
      <div className={`relative overflow-hidden bg-[#e8e4db] ${slot === 'compact' ? 'aspect-[4/3]' : 'aspect-[3/2]'}`}>
        {imageUrl ? <Cover src={imageUrl} alt={post.coverImage?.alt || post.title} /> : null}
      </div>
      <CardCopy title={post.title} meta={meta} excerpt={slot === 'compact' ? null : post.excerpt} partner={partner} />
    </Link>
  )
}

function FlightCard({
  destination,
  slot,
  plain = false,
}: {
  destination: FlightDestinationView
  slot: 'feature' | 'overlay' | 'standard' | 'compact'
  plain?: boolean
}) {
  const imageUrl = getawayImageUrl(destination.image, 1200, 900) || destination.coverFallbackUrl
  const service =
    destination.serviceType === 'via-stop' && destination.viaAirportName
      ? `Via ${destination.viaAirportName}`
      : flightServiceLabel(destination.serviceType)
  const duration =
    destination.serviceType === 'via-stop'
      ? destination.flightDurationLabel.replace(/\s*\(via [^)]+\)/i, '')
      : destination.flightDurationLabel
  const meta = [service, duration, destination.seasonal ? 'Seasonal' : null].filter(Boolean).join(' · ')
  const href = destination.relatedGuideHref || `${FLIGHTS_PAGE_PATH}#${destination.slug}`

  if (plain || !imageUrl) {
    return (
      <Link
        href={href}
        onClick={() =>
          trackGetawaysFlightDestinationClick({
            destination_slug: destination.slug,
            destination_iata: destination.iata,
            placement: 'collection',
          })
        }
        className="flex items-baseline justify-between gap-4 py-4"
      >
        <span className="font-sans-main text-lg font-black uppercase tracking-tighter text-[#251f18]">{destination.title}</span>
        <span className="font-sans-main text-sm text-[#3c4fa8]">{meta}</span>
      </Link>
    )
  }

  return (
    <Link
      href={href}
      onClick={() =>
        trackGetawaysFlightDestinationClick({
          destination_slug: destination.slug,
          destination_iata: destination.iata,
          placement: 'collection',
        })
      }
      className="group block"
    >
      <div className={`relative overflow-hidden bg-[#e8e4db] ${slot === 'compact' ? 'aspect-[4/3]' : 'aspect-[3/2]'}`}>
        <Cover src={imageUrl} alt={destination.title} />
      </div>
      <p className="mt-3 font-sans-main text-sm text-[#3c4fa8]">Flight · {meta}</p>
      <h3 className="mt-1 font-sans-main text-xl font-black uppercase tracking-tighter text-[#251f18] group-hover:text-[#3c4fa8]">
        {destination.title}
      </h3>
    </Link>
  )
}

function CardCopy({
  title,
  meta,
  excerpt,
  partner,
  large = false,
}: {
  title: string
  meta: string
  excerpt?: string | null
  partner: string | null
  large?: boolean
}) {
  return (
    <div className={large ? '' : 'mt-3'}>
      {partner ? <p className="font-sans-main text-xs font-semibold uppercase tracking-[0.12em] text-[#3c4fa8]">{partner}</p> : null}
      {meta ? <p className="mt-1 font-sans-main text-sm text-[#3c4fa8]">{meta}</p> : null}
      <h3 className={`mt-1 font-sans-main font-black uppercase tracking-tighter text-[#251f18] group-hover:text-[#3c4fa8] ${large ? 'text-3xl md:text-4xl' : 'text-xl'}`}>
        {title}
      </h3>
      {excerpt ? <p className="mt-2 line-clamp-3 font-sans-main text-sm leading-relaxed text-[#251f18]/70">{excerpt}</p> : null}
    </div>
  )
}

function Cover({ src, alt }: { src: string; alt: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, 40vw"
      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
    />
  )
}

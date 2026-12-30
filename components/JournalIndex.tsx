'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { EditorialCommercialCta } from '@/components/editorial/EditorialCommercialCta'
import { JournalCard } from '@/components/JournalCard'
import { formatEditorialDate, showUpdatedDate } from '@/lib/editorial-dates'
import { DIRECTORY_URLS } from '@/lib/directory'
import { urlFor, type JournalLandingData, type JournalPost } from '@/lib/sanity'

const PAGE_SIZE = 9

function relatedHeading(activeSlug: string) {
  switch (activeSlug) {
    case 'guides':
      return 'More Newcastle guides'
    case 'food-drink':
      return 'More food and drink'
    default:
      return 'Latest from the Journal'
  }
}

function FeaturedLead({ post }: { post: JournalPost }) {
  const imageUrl = post.coverImage
    ? urlFor(post.coverImage).width(1400).height(900).fit('crop').url()
    : null
  const date =
    showUpdatedDate(post.publishedAt, post.updatedAt) && post.updatedAt
      ? `Updated ${formatEditorialDate(post.updatedAt)}`
      : formatEditorialDate(post.publishedAt)

  return (
    <Link href={`/journal/${post.slug}`} className="group grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#f5f4f0] lg:aspect-auto lg:min-h-[420px]">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={post.coverImage?.alt || post.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />
        ) : null}
      </div>
      <div className="flex flex-col justify-center">
        {post.isPaidContent ? (
          <p className="mb-3 font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#251f18]/45">
            {post.paidContentLabel?.trim() || 'Sponsored'}
          </p>
        ) : null}
        {post.category?.title ? (
          <p className="mb-3 font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#849bff]">
            {post.category.title}
          </p>
        ) : null}
        <h2 className="font-sans-main text-3xl font-black uppercase tracking-tighter leading-[0.95] text-[#251f18] transition-colors group-hover:text-[#849bff] md:text-5xl">
          {post.title}
        </h2>
        {post.excerpt ? (
          <p className="mt-4 font-sans-main text-lg leading-relaxed text-[#251f18]/65">
            {post.excerpt}
          </p>
        ) : null}
        <time
          dateTime={post.updatedAt || post.publishedAt}
          className="mt-6 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18]/40"
        >
          {date}
        </time>
      </div>
    </Link>
  )
}

export function JournalIndex({ data }: { data: JournalLandingData }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const initialCategory = searchParams.get('category') || 'all'
  const [active, setActive] = useState(initialCategory)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const availableCategories = useMemo(() => {
    return [{ title: 'All', slug: 'all' }, ...data.categories]
  }, [data.categories])

  const featuredIds = useMemo(() => {
    const ids = new Set<string>()
    if (data.featured.lead) ids.add(data.featured.lead._id)
    for (const post of data.featured.secondary) ids.add(post._id)
    for (const post of data.essentialGuides) ids.add(post._id)
    for (const entry of data.seasonalGuides) ids.add(entry.post._id)
    return ids
  }, [data])

  const filtered = useMemo(() => {
    if (active === 'all') return data.posts
    return data.posts.filter((post) => post.category?.slug === active)
  }, [active, data.posts])

  const latest = useMemo(() => {
    if (active !== 'all') return filtered
    return filtered.filter((post) => !featuredIds.has(post._id))
  }, [active, featuredIds, filtered])

  const visibleLatest = latest.slice(0, visibleCount)

  const setCategory = useCallback(
    (slug: string) => {
      setActive(slug)
      setVisibleCount(PAGE_SIZE)
      const params = new URLSearchParams(searchParams.toString())
      if (slug === 'all') params.delete('category')
      else params.set('category', slug)
      const query = params.toString()
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
    },
    [pathname, router, searchParams],
  )

  const showDiscovery = active === 'all'

  return (
    <div className="bg-[#faf9f6]">
      <section className="px-4 pb-6 pt-10 sm:px-6 md:px-8 md:pb-8 md:pt-14">
        <div className="container mx-auto max-w-6xl">
          <h1 className="font-sans-main text-5xl font-black uppercase tracking-tighter leading-none text-[#251f18] md:text-7xl">
            {data.introHeading}
          </h1>
          <p className="mt-4 max-w-2xl font-sans-main text-lg leading-relaxed text-[#251f18]/65 md:text-xl">
            {data.introCopy}
          </p>
        </div>
      </section>

      <div className="px-4 pb-2 sm:px-6 md:px-8">
        <div className="container mx-auto max-w-6xl">
          <div
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-3 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
            role="tablist"
            aria-label="Journal categories"
          >
            {availableCategories.map((category) => {
              const isActive = active === category.slug
              return (
                <button
                  key={category.slug}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setCategory(category.slug)}
                  className={`shrink-0 border px-4 py-2.5 font-mono-main text-[10px] uppercase tracking-widest transition-colors ${
                    isActive
                      ? 'border-[#849bff] bg-[#849bff] text-white'
                      : 'border-[#251f18]/12 bg-transparent text-[#251f18] hover:border-[#849bff]'
                  }`}
                >
                  {category.title}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {showDiscovery && data.featured.lead ? (
        <section className="px-4 py-10 sm:px-6 md:px-8 md:py-14" aria-labelledby="featured-heading">
          <div className="container mx-auto max-w-6xl">
            <h2 id="featured-heading" className="sr-only">
              Featured editorial
            </h2>
            <FeaturedLead post={data.featured.lead} />
            {data.featured.secondary.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
                {data.featured.secondary.map((post) => (
                  <JournalCard key={post._id} post={post} />
                ))}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {showDiscovery && data.seasonalGuides.length > 0 ? (
        <section className="border-t border-[#251f18]/08 px-4 py-12 sm:px-6 md:px-8 md:py-14">
          <div className="container mx-auto max-w-6xl">
            <h2 className="mb-8 font-sans-main text-3xl font-black uppercase tracking-tighter text-[#251f18] md:text-4xl">
              Seasonal guides
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8">
              {data.seasonalGuides.map((entry) => (
                <div key={entry.post._id}>
                  {entry.label ? (
                    <p className="mb-3 font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#849bff]">
                      {entry.label}
                    </p>
                  ) : null}
                  <JournalCard post={entry.post} preferUpdatedDate />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {showDiscovery && data.essentialGuides.length > 0 ? (
        <section className="border-t border-[#251f18]/08 px-4 py-12 sm:px-6 md:px-8 md:py-14">
          <div className="container mx-auto max-w-6xl">
            <h2 className="mb-3 font-sans-main text-3xl font-black uppercase tracking-tighter text-[#251f18] md:text-4xl">
              The essential Newcastle guides
            </h2>
            <p className="mb-8 max-w-2xl font-sans-main text-base leading-relaxed text-[#251f18]/60">
              Evergreen local guides kept up to date for Newcastle readers. When a guide points you
              towards a café, market or local service, you can also look it up in the{' '}
              <a
                href={DIRECTORY_URLS.home}
                className="text-[#849bff] underline underline-offset-2 hover:opacity-70"
              >
                Newcastle Digest Directory
              </a>
              .
            </p>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8">
              {data.essentialGuides.map((post) => (
                <JournalCard key={post._id} post={post} preferUpdatedDate />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="border-t border-[#251f18]/08 px-4 py-12 sm:px-6 md:px-8 md:py-16">
        <div className="container mx-auto max-w-6xl">
          <h2 className="mb-8 font-sans-main text-3xl font-black uppercase tracking-tighter text-[#251f18] md:text-4xl">
            {relatedHeading(active)}
          </h2>

          {visibleLatest.length === 0 ? (
            <div className="border border-[#251f18]/08 bg-white px-8 py-16 text-center">
              <p className="font-sans-main text-lg text-[#251f18]/60">
                {data.posts.length === 0
                  ? 'No journal posts yet. Check back soon.'
                  : 'No posts in this category yet.'}
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-8">
                {visibleLatest.map((post) => (
                  <JournalCard
                    key={post._id}
                    post={post}
                    preferUpdatedDate={post.isEvergreenGuide || post.contentKind === 'guide'}
                  />
                ))}
              </div>
              {visibleCount < latest.length ? (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                    className="rounded-full border border-[#251f18]/15 px-6 py-3 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18] transition-colors hover:border-[#849bff] hover:text-[#849bff]"
                  >
                    Show more
                  </button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>

      <EditorialCommercialCta cta={data.commercialCta} section="journal" />
    </div>
  )
}

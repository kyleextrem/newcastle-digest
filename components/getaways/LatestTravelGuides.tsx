'use client'

import { useEffect, useMemo, useState } from 'react'
import { JournalCard } from '@/components/JournalCard'
import { postMatchesDestinationSlug } from '@/lib/getaways-discovery'
import type { JournalPost } from '@/lib/sanity'

export function LatestTravelGuides({
  posts,
  excludeIds = [],
  destinationFilter,
}: {
  posts: JournalPost[]
  excludeIds?: string[]
  destinationFilter?: string | null
}) {
  const [activeDestination, setActiveDestination] = useState(destinationFilter || 'all')

  useEffect(() => {
    if (destinationFilter) setActiveDestination(destinationFilter)
  }, [destinationFilter])

  const destinations = useMemo(() => {
    const map = new Map<string, string>()
    for (const post of posts) {
      if (post.destination?.slug && post.destination.title) {
        map.set(post.destination.slug, post.destination.title)
        continue
      }
      const label = post.travel?.destinationName
      if (label) {
        const slug = label
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
        if (slug) map.set(slug, label)
      }
    }
    return [...map.entries()].map(([slug, title]) => ({ slug, title }))
  }, [posts])

  const collection = useMemo(() => {
    const excluded = new Set(excludeIds)
    return posts.filter((post) => {
      if (excluded.has(post._id)) return false
      if (activeDestination !== 'all' && !postMatchesDestinationSlug(post, activeDestination)) {
        return false
      }
      return true
    })
  }, [activeDestination, excludeIds, posts])

  if (posts.length === 0) return null

  return (
    <section className="border-t border-[#251f18]/08 px-4 py-16 sm:px-6 md:px-8 md:py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-8 md:mb-10 md:flex md:items-end md:justify-between">
          <div>
            <p className="font-mono-main text-[10px] uppercase tracking-[0.28em] text-[#849bff]">
              Travel guides
            </p>
            <h2 className="mt-3 font-sans-main text-3xl font-black uppercase tracking-tighter text-[#251f18] md:text-4xl">
              Latest from Getaways
            </h2>
          </div>
          <p className="mt-3 max-w-sm font-sans-main text-sm leading-relaxed text-[#251f18]/55 md:mt-0">
            More weekends, day trips and places to stay from Newcastle.
          </p>
        </div>

        {destinations.length >= 2 ? (
          <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
            <GuideFilterChip
              active={activeDestination === 'all'}
              onClick={() => setActiveDestination('all')}
            >
              All
            </GuideFilterChip>
            {destinations.map((destination) => (
              <GuideFilterChip
                key={destination.slug}
                active={activeDestination === destination.slug}
                onClick={() => setActiveDestination(destination.slug)}
              >
                {destination.title}
              </GuideFilterChip>
            ))}
          </div>
        ) : null}

        {collection.length > 0 ? (
          <div
            className={`grid grid-cols-1 gap-6 md:gap-8 ${
              collection.length === 1
                ? 'max-w-xl'
                : collection.length === 2
                  ? 'sm:grid-cols-2'
                  : 'sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {collection.map((post) => (
              <JournalCard key={post._id} post={post} />
            ))}
          </div>
        ) : (
          <div className="border border-[#251f18]/08 bg-white px-8 py-12 text-center">
            <p className="font-sans-main text-base text-[#251f18]/60">
              No guides for this destination yet.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

function GuideFilterChip({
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
      className={`shrink-0 border px-4 py-2 font-mono-main text-[10px] uppercase tracking-widest transition-colors ${
        active
          ? 'border-[#849bff] bg-[#849bff] text-white'
          : 'border-[#251f18]/12 bg-transparent text-[#251f18] hover:border-[#849bff]'
      }`}
    >
      {children}
    </button>
  )
}

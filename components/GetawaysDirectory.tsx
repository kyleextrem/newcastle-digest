'use client'

import { useMemo, useState } from 'react'
import { JournalCard } from './JournalCard'
import type { GetawayDestination, JournalPost } from '@/lib/sanity'

export function GetawaysDirectory({
  posts,
  destinations,
  featuredId,
  supporting = [],
}: {
  posts: JournalPost[]
  destinations: GetawayDestination[]
  featuredId?: string
  supporting?: JournalPost[]
}) {
  const [active, setActive] = useState('all')
  const activeDestination = destinations.find((destination) => destination.slug === active)

  const collection = useMemo(() => {
    if (active !== 'all') {
      return posts.filter((post) => post.destination?.slug === active)
    }

    const supportingIds = new Set(supporting.map((post) => post._id))
    return posts.filter((post) => post._id !== featuredId && !supportingIds.has(post._id))
  }, [active, featuredId, posts, supporting])

  const showBrowse = destinations.length >= 2
  const showSupporting = active === 'all' && supporting.length > 0
  const showLatest = collection.length > 0

  if (!showBrowse && !showSupporting && !showLatest) return null

  return (
    <section className="px-4 py-4 sm:px-6 md:px-8 md:pb-20">
      <div className="container mx-auto max-w-6xl">
        {showBrowse ? (
          <div className="mb-12 md:mb-14">
            <h2 className="mb-6 font-sans-main text-3xl font-black uppercase tracking-tighter text-[#251f18] md:text-4xl">
              Browse by destination
            </h2>
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
              <DestinationButton active={active === 'all'} onClick={() => setActive('all')}>
                All
              </DestinationButton>
              {destinations.map((destination) => (
                <DestinationButton
                  key={destination._id}
                  active={active === destination.slug}
                  onClick={() => setActive(destination.slug)}
                >
                  {destination.title}
                </DestinationButton>
              ))}
            </div>
          </div>
        ) : null}

        {showSupporting ? (
          <div className="mb-12 md:mb-16">
            <h2 className="mb-8 font-sans-main text-3xl font-black uppercase tracking-tighter text-[#251f18] md:text-4xl">
              More escapes worth bookmarking
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
              {supporting.map((post) => (
                <JournalCard key={post._id} post={post} />
              ))}
            </div>
          </div>
        ) : null}

        {showLatest ? (
          <>
            <h2 className="mb-8 font-sans-main text-3xl font-black uppercase tracking-tighter text-[#251f18] md:mb-10 md:text-4xl">
              {activeDestination ? activeDestination.title : 'Find your next escape'}
            </h2>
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
          </>
        ) : active !== 'all' ? (
          <div className="border border-[#251f18]/08 bg-white px-8 py-14 text-center">
            <p className="font-sans-main text-lg text-[#251f18]/60">
              No getaways published for this destination yet.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  )
}

function DestinationButton({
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
      className={`shrink-0 border px-5 py-2.5 font-mono-main text-[10px] uppercase tracking-widest transition-colors ${
        active
          ? 'border-[#849bff] bg-[#849bff] text-white'
          : 'border-[#251f18]/12 bg-transparent text-[#251f18] hover:border-[#849bff]'
      }`}
    >
      {children}
    </button>
  )
}

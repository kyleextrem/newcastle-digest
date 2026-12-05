'use client'

import { useMemo, useState } from 'react'
import { NewsletterSubscribeCta } from '@/components/NewsletterSubscribeCta'
import {
  buildDestinationCards,
  categoriesWithPosts,
  discoveryCategory,
  getawaysOnlyPosts,
  type EscapeCategoryId,
} from '@/lib/getaways-discovery'
import { trackGetawaysTransportModeSelect } from '@/lib/analytics'
import { getawayCoverUrl } from '@/lib/getaways-media'
import type { GetawaysLandingData } from '@/lib/sanity'
import { DestinationDiscovery } from './DestinationDiscovery'
import { EscapeCategories } from './EscapeCategories'
import { EditorialCollection, type CollectionMode } from './EditorialCollection'
import { FeaturedGetawayEditorial } from './FeaturedGetawayEditorial'
import { FlyAwaySection } from './FlyAwaySection'
import type { JourneyMode } from './GetawayFinder'
import { GetawaysDiscoveryHero } from './GetawaysDiscoveryHero'
import { GetawaysPartnershipCta } from './GetawaysPartnershipCta'
import { LocalBackyardSection } from './LocalBackyardSection'

export function GetawaysLanding({
  data,
  fixtureDestinationCovers,
  showFixtureBanner = false,
}: {
  data: GetawaysLandingData
  destinationFilter?: string | null
  fixtureDestinationCovers?: Record<string, string>
  showFixtureBanner?: boolean
}) {
  const [finderCategory, setFinderCategory] = useState<EscapeCategoryId | 'any'>('any')
  const [collectionMode, setCollectionMode] = useState<CollectionMode>('all')

  function activateFinder(mode: JourneyMode) {
    const next = collectionMode === mode ? 'all' : mode
    setCollectionMode(next)
    if (next !== 'all') {
      trackGetawaysTransportModeSelect({
        transport_mode: next,
        placement: 'hero',
      })
    }
    if (typeof document !== 'undefined') {
      document.getElementById('where-to-next')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const getawayPosts = useMemo(() => getawaysOnlyPosts(data.posts), [data.posts])
  const finderPosts = data.finderPosts?.length ? data.finderPosts : data.posts

  const destinationCards = useMemo(
    () =>
      buildDestinationCards({
        destinations: data.destinations,
        posts: getawayPosts,
      }).map((card) => ({
        ...card,
        coverFallbackUrl: card.coverFallbackUrl || fixtureDestinationCovers?.[card.slug],
      })),
    [data.destinations, getawayPosts, fixtureDestinationCovers],
  )

  const activeCategories = useMemo(() => categoriesWithPosts(finderPosts), [finderPosts])
  const showCategoryCollection = useMemo(() => {
    if (activeCategories.length < 4) return false
    return activeCategories.every((categoryId) =>
      getawayPosts.some(
        (post) => discoveryCategory(post) === categoryId && Boolean(getawayCoverUrl(post, 800, 600)),
      ),
    )
  }, [activeCategories, getawayPosts])
  return (
    <div className="bg-[#faf9f6]">
      {showFixtureBanner ? (
        <div className="bg-[#251f18] px-4 py-2.5 text-center">
          <p className="font-mono-main text-[10px] uppercase tracking-[0.22em] text-white/80">
            Local fixtures only - not published content
          </p>
        </div>
      ) : null}

      <GetawaysDiscoveryHero
        brandHeading={data.introHeading}
        headline={data.heroHeadline}
        activeMode={collectionMode === 'all' ? null : collectionMode}
        onSelect={activateFinder}
      />

      {data.featured ? <FeaturedGetawayEditorial post={data.featured} /> : null}

      <EditorialCollection
        posts={finderPosts}
        flightDestinations={data.flightDestinations || []}
        featuredId={data.featured?._id}
        mode={collectionMode}
        category={finderCategory}
        onModeChange={setCollectionMode}
        onCategoryChange={setFinderCategory}
      />

      <FlyAwaySection destinations={data.flightDestinations || []} />

      {collectionMode === 'local' ? null : (
      <LocalBackyardSection
        posts={data.localDiscoveryPosts || []}
        heading={data.localDiscoveryHeading || 'Explore your own backyard'}
        copy={
          data.localDiscoveryCopy ||
          "You don't have to go far. Rediscover Newcastle and the surrounding region with our local guides."
        }
      />
      )}

      {destinationCards.length >= 3 ? (
        <DestinationDiscovery
          destinations={destinationCards.map((card) =>
            showFixtureBanner
              ? {
                  ...card,
                  href: `/dev/getaways-landing?destination=${encodeURIComponent(card.slug)}`,
                }
              : card,
          )}
          fixtureCovers={fixtureDestinationCovers}
        />
      ) : null}

      {showCategoryCollection ? (
        <EscapeCategories
          activeCategories={activeCategories}
          selected={finderCategory}
          onSelect={(category) => {
            setFinderCategory(category)
            setCollectionMode('all')
          }}
        />
      ) : null}

      <section className="px-4 py-10 sm:px-6 md:px-8 md:py-14">
        <div className="container mx-auto max-w-6xl">
          <NewsletterSubscribeCta
            location="getaways"
            eyebrow="Newcastle Digest"
            title="The Wednesday newsletter"
            description="Newcastle Digest, including new getaways, local guides and what's on. One email. Not a separate travel list."
          />
        </div>
      </section>

      <GetawaysPartnershipCta cta={data.commercialCta} />
    </div>
  )
}


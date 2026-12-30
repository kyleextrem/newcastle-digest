'use client'

import Image from 'next/image'
import Link from 'next/link'
import { trackGetawaysLocalDiscoveryClick } from '@/lib/analytics'
import { discoveryArticleHref } from '@/lib/getaways-discovery'
import { localDiscoveryTheme } from '@/lib/getaways-local-discovery'
import { DIRECTORY_URLS } from '@/lib/directory'
import { getawayCoverUrl } from '@/lib/getaways-media'
import type { JournalPost } from '@/lib/sanity'

export function LocalBackyardSection({
  posts,
  heading,
  copy,
}: {
  posts: JournalPost[]
  heading: string
  copy: string
}) {
  if (posts.length === 0) return null

  return (
    <section
      id="explore-your-own-backyard"
      className="scroll-mt-24 border-y border-[#251f18]/08 bg-[#faf9f6] px-4 py-8 sm:px-6 md:px-8 md:py-12"
    >
      <div className="container mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-sans-main text-xs font-medium uppercase tracking-[0.14em] text-[#3c4fa8]">
              Stay local
            </p>
            <h2 className="mt-2 font-serif-main text-3xl tracking-tight text-[#251f18] md:text-4xl">
              {heading}
            </h2>
            <p className="mt-3 font-sans-main text-base leading-relaxed text-[#251f18]/70 md:text-lg">
              {copy}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:items-end">
            <Link
              href="/journal"
              className="font-sans-main text-sm font-semibold text-[#251f18] underline decoration-[#849bff] underline-offset-4 hover:text-[#3c4fa8]"
            >
              Explore the Journal
            </Link>
            <a
              href={DIRECTORY_URLS.home}
              className="font-sans-main text-sm font-semibold text-[#251f18] underline decoration-[#849bff] underline-offset-4 hover:text-[#3c4fa8]"
            >
              Browse local businesses
            </a>
          </div>
        </div>

        <BackyardLayout posts={posts.slice(0, 6)} />
      </div>
    </section>
  )
}

function BackyardLayout({ posts }: { posts: JournalPost[] }) {
  const count = posts.length

  if (count === 1) {
    return <LocalLeadCard post={posts[0]} className="min-h-[420px] md:min-h-[520px]" />
  }

  if (count === 2) {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        {posts.map((post) => (
          <LocalLeadCard key={post._id} post={post} className="min-h-[380px] md:min-h-[480px]" />
        ))}
      </div>
    )
  }

  if (count === 4) {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        {posts.map((post) => (
          <LocalLeadCard key={post._id} post={post} className="min-h-[240px] md:min-h-[300px]" />
        ))}
      </div>
    )
  }

  const [lead, second, third, ...rest] = posts
  const remainderClass =
    rest.length === 1 ? 'md:grid-cols-1' : rest.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'

  return (
    <>
      <div className="grid gap-5 md:grid-cols-12 md:gap-6">
        <LocalLeadCard post={lead} className="md:col-span-7 md:row-span-2" />
        {second ? <LocalSideCard post={second} className="md:col-span-5" /> : null}
        {third ? <LocalSideCard post={third} className="md:col-span-5" /> : null}
      </div>
      {rest.length > 0 ? (
        <div className={`mt-5 grid gap-5 ${remainderClass}`}>
          {rest.map((post) => (
            <LocalLeadCard key={post._id} post={post} className="min-h-[280px] md:min-h-[340px]" />
          ))}
        </div>
      ) : null}
    </>
  )
}

function LocalLeadCard({ post, className }: { post: JournalPost; className?: string }) {
  const imageUrl = getawayCoverUrl(post, 1400, 1600)
  const theme = localDiscoveryTheme({
    categorySlug: post.category?.slug,
    categoryTitle: post.category?.title,
    slug: post.slug,
    title: post.title,
  })
  const href = discoveryArticleHref(post)

  return (
    <Link
      href={href}
      onClick={() =>
        trackGetawaysLocalDiscoveryClick({
          article_id: post._id,
          article_slug: post.slug,
          placement: 'backyard_lead',
        })
      }
      className={`group relative min-h-[260px] overflow-hidden bg-[#18181e] md:min-h-[320px] ${className || ''}`}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={post.coverImage?.alt || post.title}
          fill
          sizes="(max-width: 768px) 100vw, 58vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-[#18181e] via-[#18181e]/35 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
        <p className="font-sans-main text-xs font-medium uppercase tracking-[0.12em] text-white">
          {theme}
        </p>
        <h3 className="mt-2 max-w-lg font-sans-main text-2xl font-black uppercase tracking-tighter leading-[0.95] text-white md:text-3xl">
          {post.title}
        </h3>
        {post.excerpt ? (
          <p className="mt-3 line-clamp-2 max-w-md font-sans-main text-sm leading-relaxed text-white/75">
            {post.excerpt}
          </p>
        ) : null}
        <span className="mt-5 inline-block font-mono-main text-[10px] uppercase tracking-widest text-white/80">
          Read in the Journal →
        </span>
      </div>
    </Link>
  )
}

function LocalSideCard({ post, className }: { post: JournalPost; className?: string }) {
  const imageUrl = getawayCoverUrl(post, 900, 700)
  const theme = localDiscoveryTheme({
    categorySlug: post.category?.slug,
    categoryTitle: post.category?.title,
    slug: post.slug,
    title: post.title,
  })
  const href = discoveryArticleHref(post)

  return (
    <Link
      href={href}
      onClick={() =>
        trackGetawaysLocalDiscoveryClick({
          article_id: post._id,
          article_slug: post.slug,
          placement: 'backyard_side',
        })
      }
      className={`group relative min-h-[240px] overflow-hidden bg-[#18181e] md:min-h-[270px] ${className || ''}`}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={post.coverImage?.alt || post.title}
          fill
          sizes="(max-width: 768px) 100vw, 40vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-[#18181e] via-[#18181e]/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
        <p className="font-sans-main text-xs font-medium uppercase tracking-[0.12em] text-white">
          {theme}
        </p>
        <h3 className="mt-2 font-sans-main text-xl font-black uppercase tracking-tighter leading-tight text-white md:text-2xl">
          {post.title}
        </h3>
      </div>
    </Link>
  )
}


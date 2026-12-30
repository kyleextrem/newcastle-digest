import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleShare } from '@/components/editorial/ArticleShare'
import {
  ArticleTableOfContents,
  extractArticleHeadings,
} from '@/components/editorial/ArticleTableOfContents'
import {
  PaidContentDisclosure,
  SponsorshipPlacement,
} from '@/components/editorial/SponsorshipPlacement'
import { TravelSummary } from '@/components/editorial/TravelSummary'
import { EditorialLink, EditorialLinks } from '@/components/EditorialLinks'
import { DirectoryBusinessProfiles } from '@/components/editorial/DirectoryBusinessProfiles'
import { JournalCard } from '@/components/JournalCard'
import { JournalPortableText } from '@/components/JournalPortableText'
import { NewsletterSubscribeCta } from '@/components/NewsletterSubscribeCta'
import { formatEditorialDate, showUpdatedDate } from '@/lib/editorial-dates'
import {
  getGetawayBySlug,
  getGetawaySlugs,
  getRecentPosts,
  getRelatedGetaways,
  resolveRelatedArticles,
  TRIP_TYPE_LABELS,
  urlFor,
} from '@/lib/sanity'
import { getawaysOgImage } from '@/lib/getaways-seo'
import { DIRECTORY_URLS } from '@/lib/directory'
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site'
import { articleJsonLd, breadcrumbJsonLd } from '@/lib/structured-data'

export const revalidate = 60

export async function generateStaticParams() {
  const slugs = await getGetawaySlugs()
  return slugs.map((item) => ({ slug: item.slug }))
}

type PageProps = {
  params: Promise<{ slug: string }>
}

function tripTypeLabel(value?: string) {
  if (!value) return undefined
  return TRIP_TYPE_LABELS[value]
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await getGetawayBySlug(slug)

  if (!post) {
    return { title: 'Article not found', robots: { index: false, follow: false } }
  }

  const title = post.seoTitle || post.title
  const description = post.seoDescription || post.excerpt
  const canonical = `/getaways/${slug}`
  const coverOg = post.coverImage
    ? urlFor(post.coverImage).width(1200).height(630).fit('crop').url()
    : null
  const ogImage = getawaysOgImage(coverOg)
  const modified = post.updatedAt || post._updatedAt

  return {
    title,
    description,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      type: 'article',
      locale: 'en_AU',
      siteName: SITE_NAME,
      url: canonical,
      publishedTime: post.publishedAt,
      ...(modified ? { modifiedTime: modified } : {}),
      images: [{ url: ogImage || DEFAULT_OG_IMAGE }],
    },
    twitter: {
      title,
      description,
      images: [ogImage || DEFAULT_OG_IMAGE],
    },
  }
}

export default async function GetawayArticlePage({ params }: PageProps) {
  const { slug } = await params
  const post = await getGetawayBySlug(slug)

  if (!post) {
    notFound()
  }

  const [relatedFallback, relatedJournal] = await Promise.all([
    getRelatedGetaways(slug, post.destination?.slug),
    getRecentPosts(),
  ])
  const relatedGetaways = resolveRelatedArticles({
    current: post,
    manual: post.relatedPosts,
    fallback: relatedFallback,
  })
  const coverUrl = post.coverImage
    ? urlFor(post.coverImage).width(2000).height(1200).fit('crop').url()
    : null
  const canonicalUrl = `${SITE_URL}/getaways/${slug}`
  const description = post.seoDescription || post.excerpt
  const typeLabel = tripTypeLabel(post.tripType)
  const updated = showUpdatedDate(post.publishedAt, post.updatedAt)
  const headings = extractArticleHeadings(post.body)
  const standfirst = post.standfirst || post.excerpt

  const articleSchema = articleJsonLd({
    headline: post.title,
    description,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post._updatedAt,
    image: coverUrl || undefined,
    authorName: post.author?.name,
    canonicalUrl,
  })

  const breadcrumbSchema = breadcrumbJsonLd([
    { name: 'Home', url: SITE_URL },
    { name: 'Getaways', url: `${SITE_URL}/getaways` },
    { name: post.title, url: canonicalUrl },
  ])

  return (
    <article className="bg-[#faf9f6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {coverUrl ? (
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f5f4f0] md:aspect-[2/1]">
          <Image
            src={coverUrl}
            alt={post.coverImage?.alt || post.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
      ) : null}

      <div className="px-4 py-12 sm:px-6 md:px-8 md:py-16">
        <div className="container mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-main text-[10px] uppercase tracking-widest">
              <li>
                <Link href="/" className="text-[#849bff] hover:opacity-70">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#251f18]/30">
                /
              </li>
              <li>
                <Link href="/getaways" className="text-[#849bff] hover:opacity-70">
                  Getaways
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#251f18]/30">
                /
              </li>
              <li className="text-[#251f18]/50">{post.title}</li>
            </ol>
          </nav>
        </div>

        <div className="container mx-auto max-w-3xl text-center">
          {post.isPaidContent ? (
            <div className="mb-4 flex justify-center">
              <PaidContentDisclosure label={post.paidContentLabel} />
            </div>
          ) : null}
          {post.destination?.title ? (
            <p className="mb-4 font-mono-main text-[10px] uppercase tracking-[0.25em] text-[#849bff]">
              {post.destination.title}
            </p>
          ) : null}

          <h1 className="font-sans-main text-4xl font-black uppercase tracking-tighter leading-[0.95] text-[#251f18] md:text-6xl lg:text-7xl">
            {post.title}
          </h1>

          {standfirst ? (
            <p className="mx-auto mt-6 max-w-2xl font-sans-main text-lg leading-relaxed text-[#251f18]/65 md:text-xl">
              {standfirst}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18]/50">
            {post.publishedAt ? (
              <time dateTime={post.publishedAt}>{formatEditorialDate(post.publishedAt)}</time>
            ) : null}
            {updated && post.updatedAt ? (
              <time dateTime={post.updatedAt}>Updated {formatEditorialDate(post.updatedAt)}</time>
            ) : null}
            {post.author?.name ? <span>{post.author.name}</span> : null}
            {typeLabel ? <span>{typeLabel}</span> : null}
          </div>

          <div className="mt-6 flex justify-center">
            <ArticleShare
              url={canonicalUrl}
              title={post.title}
              articleId={post._id}
              contentSection="getaways"
            />
          </div>
        </div>

        {post.activeSponsorship && !post.isPaidContent ? (
          <SponsorshipPlacement
            sponsorship={post.activeSponsorship}
            articleId={post._id}
            contentSection="getaways"
          />
        ) : null}

        <TravelSummary post={post} />
        <ArticleTableOfContents headings={headings} />

        {post.body && Array.isArray(post.body) ? (
          <div className="mt-12 md:mt-16">
            <JournalPortableText value={post.body} />
          </div>
        ) : null}

        <DirectoryBusinessProfiles businesses={post.directoryBusinesses} placement="getaways_article" />

        <div className="container mx-auto max-w-3xl">
          <EditorialLinks>
            More places to escape to live in{' '}
            <EditorialLink href="/getaways">Getaways</EditorialLink>. For what&apos;s on in
            Newcastle, read the <EditorialLink href="/journal">Journal</EditorialLink>
            . For local businesses before you leave or after you return, browse the{' '}
            <EditorialLink href={DIRECTORY_URLS.home}>Newcastle Digest Directory</EditorialLink>.
          </EditorialLinks>
        </div>

        <div className="mx-auto mt-16 max-w-3xl md:mt-20">
          <NewsletterSubscribeCta
            location="getaways_article"
            eyebrow="Newcastle Digest"
            title="Want more places to go?"
            description="Discover local events, places to visit and nearby escapes in the weekly email."
          />
        </div>
      </div>

      {relatedGetaways.length > 0 ? (
        <section className="border-t border-[#251f18]/06 px-4 py-16 sm:px-6 md:px-8 md:py-24">
          <div className="container mx-auto max-w-6xl">
            <h2 className="mb-10 font-sans-main text-3xl font-black uppercase tracking-tighter text-[#251f18] md:mb-14 md:text-4xl">
              More Getaways
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-8">
              {relatedGetaways.map((item) => (
                <JournalCard key={item._id} post={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {relatedJournal.length > 0 ? (
        <section className="border-t border-[#251f18]/06 px-4 py-16 sm:px-6 md:px-8 md:py-24">
          <div className="container mx-auto max-w-6xl">
            <h2 className="mb-10 font-sans-main text-3xl font-black uppercase tracking-tighter text-[#251f18] md:mb-14 md:text-4xl">
              From the Journal
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-8">
              {relatedJournal.map((item) => (
                <JournalCard key={item._id} post={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </article>
  )
}

import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { EditorialCommercialCta } from '@/components/editorial/EditorialCommercialCta'
import { GetawaysDirectory } from '@/components/GetawaysDirectory'
import { NewsletterSubscribeCta } from '@/components/NewsletterSubscribeCta'
import {
  getGetawaysLandingData,
  TRIP_TYPE_LABELS,
  urlFor,
  type JournalPost,
} from '@/lib/sanity'
import { SITE_NAME } from '@/lib/site'

/** Keep commercial placements current without a redeploy. Expired sponsors drop within this window. */
export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const data = await getGetawaysLandingData()
  const ogImage = data.featured?.coverImage
    ? urlFor(data.featured.coverImage).width(1200).height(630).fit('crop').url()
    : undefined

  return {
    title: 'Getaways',
    description: data.introCopy,
    alternates: { canonical: '/getaways' },
    openGraph: {
      title: 'Getaways',
      description: data.introCopy,
      url: '/getaways',
      locale: 'en_AU',
      siteName: SITE_NAME,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: {
      title: 'Getaways',
      description: data.introCopy,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  }
}

function coverUrl(post: JournalPost | null, width: number, height: number) {
  if (!post?.coverImage) return null
  return urlFor(post.coverImage).width(width).height(height).fit('crop').url()
}

function GetawaysHero({
  post,
  heading,
  copy,
}: {
  post: JournalPost | null
  heading: string
  copy: string
}) {
  const imageUrl = coverUrl(post, 2000, 1200)

  if (!imageUrl) {
    return (
      <section className="bg-[#faf9f6] px-4 py-16 sm:px-6 md:px-8 md:py-20">
        <div className="container mx-auto max-w-6xl">
          <p className="mb-4 font-mono-main text-[10px] uppercase tracking-[0.3em] text-[#849bff]">
            Newcastle Digest
          </p>
          <h1 className="font-sans-main text-6xl font-black uppercase tracking-tighter leading-none text-[#251f18] md:text-8xl">
            {heading}
          </h1>
          <p className="mt-6 max-w-2xl font-sans-main text-xl leading-snug text-[#251f18]/65 md:text-2xl">
            {copy}
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="relative min-h-[480px] overflow-hidden bg-[#18181e] md:min-h-[620px]">
      <Image
        src={imageUrl}
        alt={post?.coverImage?.alt || 'Getaways'}
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#18181e] via-[#18181e]/55 to-[#18181e]/25" />
      <div className="relative z-10 flex min-h-[480px] flex-col justify-end px-4 pb-14 sm:px-6 md:min-h-[620px] md:px-8 md:pb-20">
        <div className="container mx-auto max-w-6xl">
          <p className="mb-4 font-mono-main text-[10px] uppercase tracking-[0.3em] text-[#849bff]">
            Newcastle Digest
          </p>
          <h1 className="font-sans-main text-6xl font-black uppercase tracking-tighter leading-none text-white md:text-8xl">
            {heading}
          </h1>
          <p className="mt-5 max-w-2xl font-sans-main text-xl leading-snug text-white/80 md:text-2xl">
            {copy}
          </p>
        </div>
      </div>
    </section>
  )
}

function GetawaysFeatured({ post }: { post: JournalPost }) {
  const imageUrl = coverUrl(post, 1400, 1050)
  const tripLabel = post.tripType ? TRIP_TYPE_LABELS[post.tripType] || post.tripType : null
  const driveTime = post.travel?.driveTimeFromNewcastle

  return (
    <section className="px-4 py-14 sm:px-6 md:px-8 md:py-20">
      <div className="container mx-auto max-w-6xl">
        <p className="mb-8 font-mono-main text-[10px] uppercase tracking-[0.25em] text-[#849bff]">
          Featured getaway
        </p>
        <Link
          href={`/getaways/${post.slug}`}
          className="group grid items-center gap-8 md:grid-cols-2 md:gap-12"
        >
          <div className="relative aspect-[4/3] overflow-hidden bg-[#f5f4f0]">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={post.coverImage?.alt || post.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            ) : null}
          </div>
          <div>
            {post.destination?.title ? (
              <p className="mb-4 font-mono-main text-[10px] uppercase tracking-[0.25em] text-[#849bff]">
                {post.destination.title}
              </p>
            ) : null}
            <h2 className="font-sans-main text-4xl font-black uppercase tracking-tighter leading-[0.95] text-[#251f18] transition-colors group-hover:text-[#849bff] md:text-6xl">
              {post.title}
            </h2>
            {post.excerpt ? (
              <p className="mt-5 font-sans-main text-lg leading-relaxed text-[#251f18]/65 md:text-xl">
                {post.excerpt}
              </p>
            ) : null}
            {(tripLabel || driveTime) ? (
              <p className="mt-4 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18]/45">
                {[tripLabel, driveTime].filter(Boolean).join(' · ')}
              </p>
            ) : null}
            <span className="mt-8 inline-block font-mono-main text-[10px] uppercase tracking-widest text-[#849bff]">
              Read getaway →
            </span>
          </div>
        </Link>
      </div>
    </section>
  )
}

function GetawaysEmpty() {
  return (
    <section className="px-4 pb-8 sm:px-6 md:px-8">
      <div className="container mx-auto max-w-6xl">
        <div className="border border-[#251f18]/08 bg-white px-8 py-16 text-center">
          <p className="mb-3 font-mono-main text-[10px] uppercase tracking-[0.25em] text-[#849bff]">
            Coming soon
          </p>
          <p className="font-sans-main text-lg text-[#251f18]/60">
            Places worth escaping to from Newcastle will be published here.
          </p>
        </div>
      </div>
    </section>
  )
}

export default async function GetawaysPage() {
  const data = await getGetawaysLandingData()

  return (
    <div className="bg-[#faf9f6]">
      <GetawaysHero post={data.featured} heading={data.introHeading} copy={data.introCopy} />
      {data.featured ? <GetawaysFeatured post={data.featured} /> : <GetawaysEmpty />}
      {data.featured ? (
        <GetawaysDirectory
          posts={data.posts}
          destinations={data.destinations}
          featuredId={data.featured._id}
          supporting={data.supporting}
        />
      ) : null}
      <EditorialCommercialCta cta={data.commercialCta} section="getaways" />
      <section className="px-4 py-16 sm:px-6 md:px-8 md:py-24">
        <div className="container mx-auto max-w-6xl">
          <NewsletterSubscribeCta
            location="getaways"
            eyebrow="Newcastle Digest"
            title="Want more places to go?"
            description="Get local events, places to visit and nearby escapes from Newcastle Digest."
          />
        </div>
      </section>
    </div>
  )
}

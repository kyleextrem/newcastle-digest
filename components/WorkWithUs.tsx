'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Instagram } from 'lucide-react';
import { AdvertisingEnquiryForm, AdvertisingEnquiryModal } from '@/components/advertising/EnquiryForm';
import { EditorialExamples } from '@/components/advertising/EditorialExamples';
import {
  ADVERTISING_AUDIENCE,
  CORE_ONE_OFF_PACKAGES,
  DIRECTORY_ADD_BUSINESS_URL,
  DIRECTORY_FEATURED_URL,
  EXPERIENCES_URL,
  FEATURED_EVENT_URL,
  FEATURED_JOB_URL,
  GETAWAYS_FOUNDING_OFFER_ACTIVE,
  GETAWAYS_FOUNDING_POINTS,
  GUIDE_SPONSORSHIP_TIERS,
  PARTNERSHIP_PACKAGES,
  SOCIAL_PLUS,
  SPECIALIST_OPPORTUNITIES,
  resolveProductQuery,
  type AdvertisingPackage,
} from '@/lib/advertising';
import {
  trackAdvertisingCtaClick,
  trackAdvertisingEnquiryOpen,
  trackDirectoryReferralClick,
  trackFeaturedListingClick,
} from '@/lib/analytics';
import { INSTAGRAM_URL } from '@/lib/site';

const SHELL = 'mx-auto w-full max-w-6xl px-4 sm:px-6 md:px-8';
const PRIMARY =
  'inline-flex items-center justify-center rounded-full bg-[#849bff] px-6 py-3 font-mono-main text-[10px] uppercase tracking-widest text-white transition-colors hover:bg-[#251f18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#849bff]';
const PRIMARY_ON_DARK =
  'inline-flex items-center justify-center rounded-full bg-[#849bff] px-6 py-3 font-mono-main text-[10px] uppercase tracking-widest text-white transition-colors hover:bg-white hover:text-[#251f18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#849bff]';

const FAQ_ITEMS = [
  {
    question: 'Can I advertise if my business is outside Newcastle?',
    answer:
      'Yes, when your offer is relevant to Newcastle locals. Getaways and tourism partnerships are a natural fit for nearby destinations and accommodation.',
  },
  {
    question: 'Can I combine multiple advertising options?',
    answer:
      'Yes. Many campaigns combine a core package with Social+, guide sponsorship, Getaways or a longer partnership. Tell us what you are promoting and we will suggest a practical mix.',
  },
  {
    question: 'What is the difference between a sponsored article and a sponsored guide?',
    answer:
      'A sponsored article is paid content written about your business. A guide sponsorship supports independently maintained editorial content. Sponsorship does not guarantee inclusion, favourable rankings or control over editorial recommendations.',
  },
  {
    question: 'Do I need to provide my own advertising copy?',
    answer:
      'No. Newcastle Digest prepares promotional copy for review. You can supply brand details, imagery and any must-include facts.',
  },
  {
    question: 'Can I review promotional content before publication?',
    answer: 'Yes. Relevant promotional content is shared for approval before it goes live.',
  },
  {
    question: 'How will I know how my campaign performed?',
    answer:
      'Core packages and sponsorships include a post-campaign performance summary with the relevant available results.',
  },
  {
    question: 'Is paid content clearly identified?',
    answer:
      'Yes. Sponsored articles and paid placements are labelled clearly. Guide sponsorships are presented as presenting partnerships without turning the guide into a sponsored article.',
  },
] as const;

export function WorkWithUs({ initialProduct }: { initialProduct?: string | null }) {
  const [enquiry, setEnquiry] = useState<{ packageId: AdvertisingPackage; socialPlus: boolean } | null>(
    null,
  );
  const closeEnquiry = useCallback(() => setEnquiry(null), []);
  const openEnquiry = useCallback((packageId: AdvertisingPackage, socialPlus = false, placement = 'work') => {
    trackAdvertisingEnquiryOpen({ product_id: packageId, social_plus: socialPlus, placement });
    setEnquiry({ packageId, socialPlus });
  }, []);

  useEffect(() => {
    const packageId = resolveProductQuery(initialProduct);
    if (!packageId) return;
    openEnquiry(packageId, initialProduct?.toLowerCase() === 'social-plus', 'product_query');
  }, [initialProduct, openEnquiry]);

  return (
    <div className="bg-[#faf9f6] text-[#251f18]">
      <header className={`${SHELL} pb-2 pt-8 md:pb-4 md:pt-12`}>
        <p className="font-mono-main text-[11px] uppercase tracking-[0.28em] text-[#849bff]">
          Advertise with Newcastle Digest
        </p>
        <h1 className="mt-4 font-sans-main text-[2.75rem] font-black tracking-tight text-[#251f18] sm:text-6xl lg:text-[4.25rem] lg:leading-[0.92]">
          Newcastle is reading.
          <span className="mt-1 block">Get your business in front of it.</span>
        </h1>
        <p className="mt-5 max-w-2xl font-sans-main text-lg leading-relaxed text-[#251f18]/75 md:text-xl">
          Reach Newcastle locals through our weekly newsletter, website, social channels and local experiences.
          From a single feature to a long-term partnership, we&apos;ll help you find the right way to connect.
        </p>
        <p className="mt-3 font-mono-main text-[11px] uppercase tracking-[0.22em] text-[#251f18]/55">
          One local audience. More ways to reach it.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="#advertising"
            onClick={() => trackAdvertisingCtaClick({ product_id: 'core-packages', placement: 'hero' })}
            className="inline-flex items-center justify-center rounded-full bg-[#849bff] px-7 py-3.5 font-sans-main text-sm font-bold text-white transition-colors hover:bg-[#251f18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#849bff]"
          >
            Explore advertising options
          </a>
          <a
            href="#enquire"
            className="inline-flex items-center justify-center rounded-full border border-[#251f18]/20 px-7 py-3.5 font-sans-main text-sm font-bold text-[#251f18] transition-colors hover:border-[#251f18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#849bff]"
          >
            Enquire
          </a>
        </div>
        <dl className="mt-8 grid grid-cols-1 border-y border-[#251f18]/15 sm:grid-cols-3">
          <Stat value={ADVERTISING_AUDIENCE.newsletterSubscribers} label="Newsletter subscribers" />
          <Stat
            value={ADVERTISING_AUDIENCE.instagramFollowers}
            label="Instagram followers"
            href={INSTAGRAM_URL}
          />
          <Stat value={ADVERTISING_AUDIENCE.averageOpenRate} label="Average newsletter open rate" />
        </dl>
      </header>

      <section
        id="advertising"
        className={`${SHELL} scroll-mt-28 border-t border-[#251f18]/15 py-12 md:py-16`}
        aria-labelledby="advertising-heading"
      >
        <h2 id="advertising-heading" className="max-w-3xl font-sans-main text-3xl font-black tracking-tight md:text-5xl">
          Promote your business.
        </h2>
        <p className="mt-4 max-w-2xl font-sans-main text-lg leading-relaxed text-[#251f18]/70">
          From a single newsletter feature to a complete launch campaign.
        </p>
        <div className="mt-8 border-t border-[#251f18]/15">
          {CORE_ONE_OFF_PACKAGES.map((product) => (
            <ProductRow
              key={product.id}
              name={product.name}
              price={product.priceLabel}
              summary={product.suits}
              points={product.points}
              onEnquire={() => {
                trackAdvertisingCtaClick({ product_id: product.id, placement: 'core_packages' });
                openEnquiry(product.id);
              }}
            />
          ))}
        </div>
      </section>

      <section
        id="social-plus"
        className={`${SHELL} scroll-mt-28 border-t border-[#251f18]/15 pb-12 md:pb-16`}
        aria-labelledby="social-plus-heading"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono-main text-[11px] uppercase tracking-[0.28em] text-[#849bff]">Optional add-on</p>
            <h2 id="social-plus-heading" className="mt-3 font-sans-main text-2xl font-black tracking-tight md:text-3xl">
              Take it further with Social+
            </h2>
            <p className="mt-3 font-sans-main text-base leading-relaxed text-[#251f18]/75">
              {SOCIAL_PLUS.description} Launch Package with Social+ is {SOCIAL_PLUS.combinedLaunchPriceLabel}.
            </p>
          </div>
          <p className="font-sans-main text-3xl font-black tracking-tight">{SOCIAL_PLUS.priceLabel}</p>
        </div>
        <p className="mt-4 flex items-center gap-2 font-sans-main text-base text-[#251f18]/80">
          <Instagram className="h-4 w-4 text-[#849bff]" aria-hidden />
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline decoration-[#849bff] underline-offset-4"
          >
            {ADVERTISING_AUDIENCE.instagramFollowers} Instagram followers
          </a>
        </p>
        <ul className="mt-4 grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
          {SOCIAL_PLUS.inclusions.map((point) => (
            <li key={point} className="flex gap-3 font-sans-main text-base leading-relaxed text-[#251f18]/80">
              <span className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[#849bff]" aria-hidden />
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-3xl font-sans-main text-sm leading-relaxed text-[#251f18]/65">
          Available with a Newsletter Feature, a Sponsored Article, the Launch Package, or an ongoing arrangement
          we agree. Photography, on-site shoots and video are quoted separately. Paid posts are labelled as
          advertising.
        </p>
        <button
          type="button"
          onClick={() => {
            trackAdvertisingCtaClick({ product_id: 'social-plus', placement: 'social_plus' });
            openEnquiry('unsure', true);
          }}
          className={`${PRIMARY} mt-5`}
        >
          Add Social+ to an enquiry
        </button>
      </section>

      <section id="partnerships" className="scroll-mt-28 bg-[#251f18] text-[#faf9f6]" aria-labelledby="partnerships-heading">
        <div className={`${SHELL} py-12 md:py-16`}>
          <h2 id="partnerships-heading" className="max-w-3xl font-sans-main text-3xl font-black tracking-tight md:text-5xl">
            Become a Newcastle Digest partner.
          </h2>
          <p className="mt-4 max-w-2xl font-sans-main text-lg leading-relaxed text-white/70">
            Build a consistent presence with Newcastle locals throughout the year.
          </p>
          <div className="mt-8 border-t border-white/15">
            {PARTNERSHIP_PACKAGES.map((product) => (
              <ProductRow
                key={product.id}
                tone="dark"
                name={product.name}
                price={product.priceLabel}
                priceSuffix={product.priceSuffix}
                summary={product.summary}
                points={product.points}
                onEnquire={() => {
                  trackAdvertisingCtaClick({ product_id: product.id, placement: 'partnerships' });
                  openEnquiry(product.id);
                }}
              />
            ))}
          </div>
          <div className="mt-2 flex flex-col gap-5 border-t border-white/15 pt-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h3 className="font-sans-main text-2xl font-black tracking-tight">Longer-term partnerships</h3>
              <p className="mt-2 font-sans-main text-base leading-relaxed text-white/75">
                Quarterly, annual and tailored partnership arrangements are available on enquiry.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                trackAdvertisingCtaClick({ product_id: 'partnership', placement: 'partnerships' });
                openEnquiry('partnership');
              }}
              className={`${PRIMARY_ON_DARK} w-full shrink-0 md:w-auto`}
            >
              Enquire about a longer partnership
            </button>
          </div>
        </div>
      </section>

      <section
        id="more-ways"
        className={`${SHELL} scroll-mt-28 border-t border-[#251f18]/15 py-12 md:py-16`}
        aria-labelledby="more-ways-heading"
      >
        <h2 id="more-ways-heading" className="max-w-3xl font-sans-main text-3xl font-black tracking-tight md:text-5xl">
          More ways to reach Newcastle.
        </h2>
        <p className="mt-4 max-w-2xl font-sans-main text-lg leading-relaxed text-[#251f18]/70">
          Connect with Newcastle locals through our guides, travel content, community experiences and new
          advertising opportunities.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {SPECIALIST_OPPORTUNITIES.map((opportunity) => (
            <article
              key={opportunity.id}
              id={opportunity.sectionId}
              className="scroll-mt-28 border border-[#251f18]/12 bg-white p-6"
            >
              <p className="font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#849bff]">
                {opportunity.priceLabel}
              </p>
              <h3 className="mt-3 font-sans-main text-2xl font-black tracking-tight">{opportunity.name}</h3>
              <p className="mt-3 font-sans-main text-base leading-relaxed text-[#251f18]/75">
                {opportunity.description}
              </p>
              <button
                type="button"
                onClick={() => {
                  trackAdvertisingCtaClick({
                    product_id: opportunity.packageId,
                    placement: 'specialist',
                  });
                  openEnquiry(opportunity.packageId);
                }}
                className={`${PRIMARY} mt-5`}
              >
                {opportunity.ctaLabel}
              </button>
            </article>
          ))}
        </div>

        <div className="mt-10 border-t border-[#251f18]/15 pt-8">
          <h3 className="font-sans-main text-2xl font-black tracking-tight">Guide Sponsorships</h3>
          <p className="mt-3 max-w-3xl font-sans-main text-base leading-relaxed text-[#251f18]/75">
            A guide sponsor supports independently maintained editorial content. Sponsorship does not guarantee
            inclusion, favourable rankings or control over editorial recommendations. Exclusivity is agreed
            commercially to avoid overlapping commitments.
          </p>
          <div className="mt-6 space-y-3">
            {GUIDE_SPONSORSHIP_TIERS.map((tier) => (
              <details key={tier.id} className="group border border-[#251f18]/12 bg-white px-5 py-4">
                <summary className="cursor-pointer list-none font-sans-main text-lg font-black tracking-tight marker:content-none">
                  <span className="flex flex-wrap items-baseline justify-between gap-3">
                    <span>
                      {tier.name} · {tier.priceLabel}
                    </span>
                    <span className="font-mono-main text-[10px] uppercase tracking-widest text-[#849bff]">
                      {tier.duration}
                    </span>
                  </span>
                </summary>
                <ul className="mt-4 space-y-1.5 font-sans-main text-base leading-relaxed text-[#251f18]/80">
                  {tier.points.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[#849bff]" aria-hidden />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    trackAdvertisingCtaClick({ product_id: tier.id, placement: 'guide_tiers' });
                    openEnquiry(tier.id);
                  }}
                  className={`${PRIMARY} mt-5`}
                >
                  Enquire about {tier.name}
                </button>
              </details>
            ))}
          </div>
          <p className="mt-5 font-sans-main text-sm leading-relaxed text-[#251f18]/65">
            Examples of relevant guides include the{' '}
            <Link href="/journal/newcastle-markets-guide" className="underline decoration-[#849bff] underline-offset-4">
              Markets Guide
            </Link>
            ,{' '}
            <Link href="/journal/newcastle-gig-guide" className="underline decoration-[#849bff] underline-offset-4">
              Gig Guide
            </Link>
            , school holiday guides and seasonal features. Availability is confirmed through enquiry.
          </p>
        </div>

        <div className="mt-10 border-t border-[#251f18]/15 pt-8">
          <h3 className="font-sans-main text-2xl font-black tracking-tight">Getaways founding package</h3>
          <p className="mt-3 max-w-3xl font-sans-main text-base leading-relaxed text-[#251f18]/75">
            {GETAWAYS_FOUNDING_OFFER_ACTIVE
              ? 'The founding Getaways package is $350 for the first three confirmed partners. The intended standard price after the founding period is $500.'
              : 'Getaways partnerships start from $500. Tailored destination and tourism partnerships are available on enquiry.'}
          </p>
          {GETAWAYS_FOUNDING_OFFER_ACTIVE ? (
            <ul className="mt-4 max-w-3xl space-y-1.5 font-sans-main text-base leading-relaxed text-[#251f18]/80">
              {GETAWAYS_FOUNDING_POINTS.map((point) => (
                <li key={point} className="flex gap-3">
                  <span className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[#849bff]" aria-hidden />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-4 max-w-3xl font-sans-main text-sm leading-relaxed text-[#251f18]/65">
            Destination guide sponsorship, accommodation launch campaigns and quarterly tourism partnerships are
            available on enquiry.
          </p>
        </div>

        <div className="mt-10 border-t border-[#251f18]/15 pt-8">
          <h3 className="font-sans-main text-2xl font-black tracking-tight">Experiences &amp; events</h3>
          <p className="mt-3 max-w-3xl font-sans-main text-base leading-relaxed text-[#251f18]/75">
            Local businesses can partner with Newcastle Digest on curated experiences, or enquire about sponsoring
            upcoming community events. Commercial arrangements are negotiated individually.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => openEnquiry('experiences-collaboration')}
              className={PRIMARY}
            >
              Enquire about a collaboration
            </button>
            <button type="button" onClick={() => openEnquiry('experience-sponsorship')} className={PRIMARY}>
              Enquire about event sponsorship
            </button>
            <a
              href={EXPERIENCES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full border border-[#251f18]/20 px-6 py-3 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18] transition-colors hover:border-[#251f18]"
            >
              Visit Experiences
            </a>
          </div>
        </div>

        <div className="mt-10 border-t border-[#251f18]/15 pt-8">
          <h3 className="font-sans-main text-2xl font-black tracking-tight">Print advertising</h3>
          <p className="mt-3 max-w-3xl font-sans-main text-base leading-relaxed text-[#251f18]/75">
            A shared physical community mailer is in commercial validation for 2027. Registering interest is an
            expression of interest, not a confirmed booking. Household numbers, suburbs, prices and delivery dates
            will be published once validated.
          </p>
        </div>
      </section>

      <section
        id="listings"
        className={`${SHELL} scroll-mt-28 border-t border-[#251f18]/15 py-12 md:py-16`}
        aria-labelledby="listings-heading"
      >
        <h2 id="listings-heading" className="max-w-3xl font-sans-main text-3xl font-black tracking-tight md:text-5xl">
          Just have something to list?
        </h2>
        <div className="mt-8 border-t border-[#251f18]/15">
          <CompactListing
            name="Featured Event"
            price="$49"
            description="Promote an event through the Newcastle Digest Events platform."
            href={FEATURED_EVENT_URL}
            onClick={() => trackFeaturedListingClick({ listing_type: 'event' })}
          />
          <CompactListing
            name="Featured Job"
            price="$99"
            description="Promote a local role through the Newcastle Digest Jobs board."
            href={FEATURED_JOB_URL}
            onClick={() => trackFeaturedListingClick({ listing_type: 'job' })}
          />
        </div>

        <div className="mt-10 border-t border-[#251f18]/15 pt-8">
          <p className="font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#849bff]">
            Newcastle Digest Directory
          </p>
          <h3 className="mt-3 font-sans-main text-2xl font-black tracking-tight">
            List your business, then decide whether to advertise.
          </h3>
          <p className="mt-3 max-w-3xl font-sans-main text-base leading-relaxed text-[#251f18]/75">
            A Directory listing is free. Local businesses can claim an existing profile or apply to
            be added, with contact details, hours and reviews on the free plan. Featured category
            placement is a paid advertising option for businesses that want to stand out in one
            Directory category. Business Plus includes those Featured benefits, plus Newcastle Digest
            newsletter and Journal advertising across the year.
          </p>
          <p className="mt-3 max-w-3xl font-sans-main text-base leading-relaxed text-[#251f18]/75">
            Directory membership and Newcastle Digest advertising sit together, but they are not the
            same thing. A listing does not buy editorial coverage, and a newsletter campaign does not
            replace a Directory profile. Paid Directory plans are labelled as advertising.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={DIRECTORY_FEATURED_URL}
              onClick={() =>
                trackDirectoryReferralClick({
                  placement: 'work_get_featured',
                  destination: DIRECTORY_FEATURED_URL,
                })
              }
              className={PRIMARY}
            >
              See Directory advertising
            </a>
            <a
              href={DIRECTORY_ADD_BUSINESS_URL}
              onClick={() =>
                trackDirectoryReferralClick({
                  placement: 'work_list_business',
                  destination: DIRECTORY_ADD_BUSINESS_URL,
                })
              }
              className="inline-flex items-center justify-center rounded-full border border-[#251f18]/20 px-6 py-3 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18] transition-colors hover:border-[#251f18]"
            >
              List or claim a business
            </a>
          </div>
        </div>
        <div className="mt-8 max-w-3xl border border-[#251f18]/12 bg-white p-6">
          <h3 className="font-sans-main text-2xl font-black tracking-tight">Looking for something more tailored?</h3>
          <p className="mt-3 font-sans-main text-base leading-relaxed text-[#251f18]/75">
            We can put together a campaign across Newcastle Digest&apos;s newsletter, website, social channels,
            guides and experiences.
          </p>
          <button
            type="button"
            onClick={() => {
              trackAdvertisingCtaClick({ product_id: 'campaigns', placement: 'custom' });
              openEnquiry('campaigns');
            }}
            className={`${PRIMARY} mt-5`}
          >
            Discuss a custom campaign
          </button>
        </div>
      </section>

      <section id="examples" className={`${SHELL} scroll-mt-28 border-t border-[#251f18]/15 py-12 md:py-16`} aria-labelledby="examples-heading">
        <h2 id="examples-heading" className="max-w-3xl font-sans-main text-3xl font-black tracking-tight md:text-5xl">
          See Newcastle Digest in action.
        </h2>
        <p className="mt-4 max-w-2xl font-sans-main text-lg leading-relaxed text-[#251f18]/70">
          Independent editorial coverage is labelled clearly below. Sponsored content and campaign case studies
          will be added here as they are published.
        </p>
        <EditorialExamples />
      </section>

      <section
        id="how-it-works"
        className={`${SHELL} scroll-mt-28 border-t border-[#251f18]/15 py-12 md:py-16`}
        aria-labelledby="how-it-works-heading"
      >
        <h2 id="how-it-works-heading" className="max-w-3xl font-sans-main text-3xl font-black tracking-tight md:text-5xl">
          How advertising works.
        </h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          <ProcessStep
            step="01"
            title="Tell us what you’re promoting"
            copy="Share a little about your business, goals and the advertising opportunity you’re interested in."
          />
          <ProcessStep
            step="02"
            title="We prepare your campaign"
            copy="We’ll confirm availability, agree on the details and prepare the relevant advertising for your review."
          />
          <ProcessStep
            step="03"
            title="Reach Newcastle"
            copy="Your campaign goes live and we’ll share relevant available performance results."
          />
        </ol>
        <p className="mt-6 max-w-3xl font-sans-main text-sm leading-relaxed text-[#251f18]/65">
          No mandatory discovery call. No payment required to enquire. No obligation when submitting an enquiry.
        </p>
      </section>

      <section id="enquire" className={`${SHELL} scroll-mt-28 border-t border-[#251f18]/15 py-12 md:py-16`} aria-labelledby="enquire-heading">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.15fr)] lg:gap-14">
          <div>
            <h2 id="enquire-heading" className="font-sans-main text-3xl font-black tracking-tight md:text-5xl">
              Have something to promote?
            </h2>
            <p className="mt-4 font-sans-main text-lg leading-relaxed text-[#251f18]/70">
              Tell us what you&apos;re promoting. We&apos;ll reply by email with a placement, a price and
              availability. There is no call to book, and nothing to pay to enquire.
            </p>
          </div>
          <AdvertisingEnquiryForm source="work" initialPackage="unsure" idPrefix="work-inline" />
        </div>
      </section>

      <section id="faqs" className={`${SHELL} scroll-mt-28 border-t border-[#251f18]/15 py-12 md:pb-20`} aria-labelledby="faqs-heading">
        <h2 id="faqs-heading" className="max-w-3xl font-sans-main text-3xl font-black tracking-tight md:text-5xl">
          Frequently asked questions.
        </h2>
        <div className="mt-8 space-y-3">
          {FAQ_ITEMS.map((item) => (
            <details key={item.question} className="border border-[#251f18]/12 bg-white px-5 py-4">
              <summary className="cursor-pointer font-sans-main text-lg font-black tracking-tight">
                {item.question}
              </summary>
              <p className="mt-3 font-sans-main text-base leading-relaxed text-[#251f18]/75">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <AdvertisingEnquiryModal
        open={enquiry !== null}
        source="work"
        packageId={enquiry?.packageId ?? 'unsure'}
        initialSocialPlus={enquiry?.socialPlus ?? false}
        onClose={closeEnquiry}
      />
    </div>
  );
}

function Stat({ value, label, href }: { value: string; label: string; href?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[#251f18]/15 py-3 last:border-b-0 sm:flex-col sm:items-start sm:justify-start sm:gap-1 sm:border-b-0 sm:px-6 sm:py-4 sm:first:pl-0 sm:[&:not(:first-child)]:border-l">
      <dd className="font-sans-main text-2xl font-black tracking-tight md:text-3xl">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${value} Instagram followers. Opens the Newcastle Digest Instagram profile.`}
            className="underline decoration-transparent underline-offset-4 hover:decoration-[#849bff]"
          >
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
      <dt className="flex items-center gap-1.5 text-right font-sans-main text-sm leading-snug text-[#251f18]/65 sm:text-left">
        {href ? <Instagram className="h-3.5 w-3.5 shrink-0 text-[#849bff]" aria-hidden /> : null}
        {label}
      </dt>
    </div>
  );
}

function ProductRow({
  name,
  price,
  priceSuffix,
  summary,
  points,
  onEnquire,
  tone = 'light',
}: {
  name: string;
  price: string;
  priceSuffix?: string;
  summary?: string;
  points: readonly string[];
  onEnquire: () => void;
  tone?: 'light' | 'dark';
}) {
  const dark = tone === 'dark';

  return (
    <article
      className={`grid gap-5 border-b py-8 last:border-b-0 md:grid-cols-[12rem_minmax(0,1fr)_auto] md:items-start md:gap-10 ${dark ? 'border-white/15' : 'border-[#251f18]/15'}`}
    >
      <p className={`font-sans-main text-4xl font-black tracking-tight md:text-5xl ${dark ? 'text-white' : 'text-[#251f18]'}`}>
        {price}
        {priceSuffix ? <span className={`text-lg ${dark ? 'text-white/55' : 'text-[#251f18]/55'}`}>{priceSuffix}</span> : null}
      </p>
      <div>
        <h3 className={`font-sans-main text-2xl font-black tracking-tight ${dark ? 'text-white' : 'text-[#251f18]'}`}>
          {name}
        </h3>
        {summary ? (
          <p className={`mt-2 font-sans-main text-base leading-relaxed ${dark ? 'text-white/75' : 'text-[#251f18]/80'}`}>
            {summary}
          </p>
        ) : null}
        <ul className={`mt-3 space-y-1.5 font-sans-main text-base leading-relaxed ${dark ? 'text-white/75' : 'text-[#251f18]/80'}`}>
          {points.map((point) => (
            <li key={point} className="flex gap-3">
              <span className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[#849bff]" aria-hidden />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        onClick={onEnquire}
        className={`${dark ? PRIMARY_ON_DARK : PRIMARY} w-full md:mt-1 md:w-auto md:self-center`}
        aria-label={`Enquire about ${name}`}
      >
        Enquire
      </button>
    </article>
  );
}

function CompactListing({
  name,
  price,
  description,
  href,
  onClick,
}: {
  name: string;
  price: string;
  description: string;
  href: string;
  onClick: () => void;
}) {
  return (
    <article className="flex flex-col gap-4 border-b border-[#251f18]/15 py-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#849bff]">{price}</p>
        <h3 className="mt-2 font-sans-main text-xl font-black tracking-tight">{name}</h3>
        <p className="mt-2 max-w-2xl font-sans-main text-base leading-relaxed text-[#251f18]/75">{description}</p>
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={`${PRIMARY} shrink-0`}
      >
        Learn more
      </a>
    </article>
  );
}

function ProcessStep({ step, title, copy }: { step: string; title: string; copy: string }) {
  return (
    <li className="border border-[#251f18]/12 bg-white p-6">
      <p className="font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#849bff]">{step}</p>
      <h3 className="mt-3 font-sans-main text-xl font-black tracking-tight">{title}</h3>
      <p className="mt-3 font-sans-main text-base leading-relaxed text-[#251f18]/75">{copy}</p>
    </li>
  );
}

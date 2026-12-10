'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { AdvertisingEnquiryForm } from '@/components/advertising/EnquiryForm';
import { ADVERTISING_AUDIENCE } from '@/lib/advertising';
import { captureEnquiryAttribution } from '@/lib/enquiry-attribution';
import { INSTAGRAM_URL, LOGO_IMAGE, SITE_NAME } from '@/lib/site';

const SHELL = 'mx-auto w-full max-w-6xl px-4 sm:px-6 md:px-8';
const PRIMARY =
  'inline-flex items-center justify-center rounded-full bg-[#849bff] px-7 py-3.5 font-sans-main text-sm font-bold text-white transition-colors hover:bg-[#251f18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#849bff]';

export function AdvertiseLanding() {
  useEffect(() => {
    captureEnquiryAttribution();
  }, []);

  return (
    <div className="bg-[#faf9f6] text-[#251f18]">
      <header className="border-b border-[#251f18]/10">
        <div className={`${SHELL} flex items-center justify-between gap-4 py-4`}>
          <Link
            href="/"
            className="inline-flex items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#849bff]"
          >
            <img src={LOGO_IMAGE} alt={SITE_NAME} width={36} height={36} className="h-9 w-9" />
            <span className="font-sans-main text-sm font-black tracking-tight sm:text-base">
              Newcastle Digest
            </span>
          </Link>
          <Link
            href="/work"
            className="font-mono-main text-[10px] uppercase tracking-widest text-[#251f18]/55 transition-colors hover:text-[#251f18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#849bff]"
          >
            Full advertising options
          </Link>
        </div>
      </header>

      <section className={`${SHELL} pt-10 md:pt-14`} aria-labelledby="advertise-hero-heading">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="font-mono-main text-[11px] uppercase tracking-[0.28em] text-[#849bff]">
              Advertise with Newcastle Digest
            </p>
            <h1
              id="advertise-hero-heading"
              className="mt-4 font-sans-main text-[2.5rem] font-black tracking-tight text-[#251f18] sm:text-5xl lg:text-[3.5rem] lg:leading-[0.95]"
            >
              Get your business in front of Newcastle.
            </h1>
            <p className="mt-5 max-w-xl font-sans-main text-lg leading-relaxed text-[#251f18]/75">
              Reach an established local audience through Newcastle Digest&apos;s weekly newsletter,
              website and Instagram.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <a href="#enquire" className={PRIMARY}>
                Enquire about advertising
              </a>
              <p className="font-sans-main text-sm text-[#251f18]/60">
                Advertising opportunities from $250.
              </p>
            </div>

            <dl className="mt-10 grid grid-cols-1 border-y border-[#251f18]/15 sm:grid-cols-3">
              <Stat value={ADVERTISING_AUDIENCE.newsletterSubscribers} label="Newsletter subscribers" />
              <Stat value={ADVERTISING_AUDIENCE.averageOpenRate} label="Average newsletter open rate" />
              <Stat
                value={ADVERTISING_AUDIENCE.instagramFollowers}
                label="Instagram followers"
                href={INSTAGRAM_URL}
              />
            </dl>
          </div>

          <div id="enquire" className="scroll-mt-8 lg:col-span-6 lg:row-span-2">
            <div className="border border-[#251f18]/12 bg-white px-5 py-6 sm:px-7 sm:py-8">
              <h2 className="font-sans-main text-2xl font-black tracking-tight sm:text-3xl">
                Let&apos;s talk about your business.
              </h2>
              <p className="mt-3 font-sans-main text-base leading-relaxed text-[#251f18]/70">
                Tell us a little about what you&apos;re looking to promote and we&apos;ll be in touch
                with some suitable advertising options.
              </p>
              <div className="mt-6">
                <AdvertisingEnquiryForm
                  source="advertise"
                  variant="simplified"
                  idPrefix="advertise"
                  initialPackage="unsure"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-[#251f18]/15 pt-10 lg:col-span-6 lg:border-t-0 lg:pt-0">
            <WaysToAdvertise />
          </div>
        </div>
      </section>

      <section className={`${SHELL} py-12 md:py-16`} aria-labelledby="editorial-example-heading">
        <p className="font-mono-main text-[11px] uppercase tracking-[0.28em] text-[#849bff]">
          Editorial example
        </p>
        <h2 id="editorial-example-heading" className="mt-3 font-sans-main text-2xl font-black tracking-tight md:text-3xl">
          How Newcastle Digest writes about local businesses.
        </h2>
        <p className="mt-3 max-w-2xl font-sans-main text-base leading-relaxed text-[#251f18]/70">
          This is an editorial example, not paid advertising. Sponsored content is clearly labelled.
        </p>
        <article className="mt-8 grid items-center gap-6 border-y border-[#251f18]/15 py-8 md:grid-cols-12 md:gap-10 md:py-10">
          <div className="md:col-span-7">
            <img
              src="/advertising/sando-man-katsu.jpg"
              alt="Chicken katsu sando from Sando Man, held over the grass at Warners Bay"
              width={1600}
              height={2133}
              className="aspect-[5/4] w-full object-cover object-[center_72%]"
            />
          </div>
          <div className="md:col-span-5 md:py-4">
            <p className="font-sans-main text-sm font-bold uppercase tracking-[0.08em] text-[#251f18]">
              Editorial example · Not paid advertising
            </p>
            <h3 className="mt-2 font-sans-main text-3xl font-black tracking-tight text-[#251f18]">
              <Link
                href="/previous-newsletters/newcastle-digest-14-october"
                className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#849bff] hover:text-[#849bff]"
              >
                Local Gem: Sando Man
              </Link>
            </h3>
            <p className="mt-4 font-sans-main text-base leading-relaxed text-[#251f18]/70">
              The food truck serves Japanese-style sandwiches with a mix of local and global flavours,
              and one bite took me straight back to Japan.
            </p>
            <Link
              href="/previous-newsletters/newcastle-digest-14-october"
              className="mt-5 inline-flex font-mono-main text-[10px] uppercase tracking-widest text-[#849bff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#849bff] hover:opacity-70"
            >
              Read the 14 October newsletter →
            </Link>
          </div>
        </article>
      </section>

      <footer className={`${SHELL} border-t border-[#251f18]/10 pb-12 pt-8`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-sans-main text-sm text-[#251f18]/55">
            © {new Date().getFullYear()} Newcastle Digest
          </p>
          <Link
            href="/work"
            className="font-mono-main text-[10px] uppercase tracking-widest text-[#251f18]/55 transition-colors hover:text-[#251f18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#849bff]"
          >
            View full advertising catalogue and pricing →
          </Link>
        </div>
      </footer>
    </div>
  );
}

function WaysToAdvertise() {
  return (
    <div>
      <h2 className="font-sans-main text-2xl font-black tracking-tight md:text-3xl">
        Ways to advertise
      </h2>
      <p className="mt-3 max-w-xl font-sans-main text-base leading-relaxed text-[#251f18]/70">
        Core options for local businesses, plus guide sponsorships, tourism campaigns and tailored
        partnerships when you need something more specific.
      </p>
      <ul className="mt-6 space-y-4 border-t border-[#251f18]/15 pt-6">
        <Opportunity
          title="Newsletter advertising"
          copy="A dedicated feature in the Wednesday newsletter that reaches an established local audience."
        />
        <Opportunity
          title="Sponsored articles and social media"
          copy="Longer website stories, launch packages and optional Instagram promotion when you want more depth."
        />
        <Opportunity
          title="Ongoing brand partnerships"
          copy="Category sponsorships and monthly partnerships for businesses that want regular presence."
        />
      </ul>
      <Link
        href="/work"
        className="mt-6 inline-flex font-mono-main text-[10px] uppercase tracking-widest text-[#849bff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#849bff] hover:opacity-70"
      >
        See the full advertising catalogue and pricing →
      </Link>
    </div>
  );
}

function Opportunity({ title, copy }: { title: string; copy: string }) {
  return (
    <li className="border-b border-[#251f18]/10 pb-4">
      <p className="font-sans-main text-lg font-bold tracking-tight text-[#251f18]">{title}</p>
      <p className="mt-1.5 font-sans-main text-base leading-relaxed text-[#251f18]/70">{copy}</p>
    </li>
  );
}

function Stat({
  value,
  label,
  href,
}: {
  value: string;
  label: string;
  href?: string;
}) {
  const content = (
    <>
      <dt className="font-mono-main text-[10px] uppercase tracking-[0.2em] text-[#251f18]/45">{label}</dt>
      <dd className="mt-2 font-sans-main text-2xl font-black tracking-tight text-[#251f18] sm:text-3xl">
        {value}
      </dd>
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="block px-0 py-4 transition-colors hover:text-[#849bff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#849bff] sm:px-4 sm:first:pl-0 sm:last:pr-0"
      >
        {content}
      </a>
    );
  }

  return <div className="px-0 py-4 sm:px-4 sm:first:pl-0 sm:last:pr-0">{content}</div>;
}

import React from 'react';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import {
  EVENTS_SITE_URL,
  formatEventWhen,
  type DirectoryEvent,
  type DirectoryFeed,
} from '@/lib/events-directory';
import { DIRECTORY_URLS } from '@/lib/directory';

const SUBMIT_URL = `${EVENTS_SITE_URL}/submit`;
const FEATURE_URL = `${EVENTS_SITE_URL}/feature`;

const TIMEFRAME_LINKS = [
  { label: 'Tonight', href: `${EVENTS_SITE_URL}/events/tonight` },
  { label: 'Today', href: `${EVENTS_SITE_URL}/events/today` },
  { label: 'This week', href: `${EVENTS_SITE_URL}/events/this-week` },
  { label: 'This weekend', href: `${EVENTS_SITE_URL}/events/this-weekend` },
  { label: 'Free', href: `${EVENTS_SITE_URL}/events/free` },
  { label: 'School holidays', href: `${EVENTS_SITE_URL}/events/school-holidays` },
  { label: "New Year's Eve", href: `${EVENTS_SITE_URL}/events/new-years-eve` },
] as const;

const GUIDE_LINKS = [
  { label: 'Gig Guide', href: '/journal/newcastle-gig-guide' },
  { label: 'Markets guide', href: '/journal/newcastle-markets-guide' },
  { label: 'Directory', href: DIRECTORY_URLS.home },
] as const;

type EventsPageProps = {
  feed: DirectoryFeed;
};

export const EventsPage: React.FC<EventsPageProps> = ({ feed }) => {
  const hasEvents = feed.windows.some((window) => window.events.length > 0);

  return (
    <div className="bg-[#faf9f6]">
      <section className="relative w-full overflow-hidden">
        <div className="absolute inset-0 bg-[#faf9f6]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_100%_80%_at_50%_-20%,rgba(132,155,255,0.12),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_80%_80%,rgba(132,155,255,0.06),transparent_45%)]" />

        <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-16 md:py-24">
          <div className="max-w-3xl">
            <div className="inline-block h-px w-12 bg-[#849bff]/40 mb-8" aria-hidden />
            <p className="font-mono-main text-[10px] uppercase tracking-[0.35em] text-[#251f18]/50 mb-6">
              Newcastle Digest
            </p>
            <h1 className="font-sans-main font-black text-5xl sm:text-6xl md:text-7xl uppercase tracking-tighter leading-[0.88] text-[#251f18]">
              What&apos;s On in Newcastle
            </h1>
            <p className="font-sans-main text-lg md:text-xl text-[#251f18]/65 mt-8 max-w-2xl leading-relaxed">
              A local guide to upcoming events in Newcastle, NSW. Browse what is
              on this week and this weekend, then open an event for details,
              venue and tickets.
            </p>
            <p className="font-sans-main text-base md:text-lg text-[#251f18]/55 mt-4 max-w-2xl leading-relaxed">
              Listings come from the Newcastle Digest Events directory. You can
              also jump to tonight, today, free events and other timeframes, or
              read the Gig Guide and Markets guide.
            </p>
          </div>

          <nav
            aria-label="Event timeframes and guides"
            className="mt-10 flex flex-wrap gap-x-5 gap-y-3"
          >
            {TIMEFRAME_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-mono-main text-[10px] uppercase tracking-widest text-[#849bff] hover:opacity-70"
              >
                {link.label}
              </a>
            ))}
            {GUIDE_LINKS.map((link) =>
              link.href.startsWith('http') ? (
                <a
                  key={link.href}
                  href={link.href}
                  className="font-mono-main text-[10px] uppercase tracking-widest text-[#849bff] hover:opacity-70"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-mono-main text-[10px] uppercase tracking-widest text-[#849bff] hover:opacity-70"
                >
                  {link.label}
                </Link>
              ),
            )}
          </nav>
        </div>
      </section>

      <section className="px-4 sm:px-6 md:px-8 pb-16 md:pb-24">
        <div className="container mx-auto max-w-6xl space-y-14 md:space-y-16">
          {hasEvents ? (
            feed.windows.map((window) => (
              <div key={window.id}>
                <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
                  <h2 className="font-sans-main font-black text-3xl md:text-4xl uppercase tracking-tighter text-[#251f18]">
                    {window.label}
                  </h2>
                  <a
                    href={window.href}
                    className="font-mono-main text-[10px] uppercase tracking-widest text-[#849bff] hover:opacity-70"
                  >
                    See all →
                  </a>
                </div>
                {window.events.length > 0 ? (
                  <ul className="divide-y divide-[#251f18]/10 border-y border-[#251f18]/10">
                    {window.events.map((event) => (
                      <EventRow key={`${window.id}-${event.slug}`} event={event} />
                    ))}
                  </ul>
                ) : (
                  <p className="font-sans-main text-base text-[#251f18]/55">
                    Nothing listed for {window.label.toLowerCase()} yet.
                  </p>
                )}
              </div>
            ))
          ) : (
            <div className="max-w-2xl">
              <h2 className="font-sans-main font-black text-3xl md:text-4xl uppercase tracking-tighter text-[#251f18]">
                Browse the full directory
              </h2>
              <p className="font-sans-main text-lg text-[#251f18]/60 mt-4 leading-relaxed">
                The live list is unavailable right now. Open the Newcastle Digest
                Events directory to see what is on, or try again shortly.
              </p>
              <a
                href={EVENTS_SITE_URL}
                className="mt-8 inline-flex items-center gap-2 bg-[#849bff] text-white px-8 py-4 rounded-full font-mono-main text-[10px] uppercase tracking-widest hover:bg-[#251f18] transition-all"
              >
                Open events directory <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      </section>

      <section className="px-4 sm:px-6 md:px-8 py-16 md:py-24 bg-[#f5f4f0]">
        <div className="container mx-auto max-w-6xl grid lg:grid-cols-2 gap-10 lg:gap-16">
          <div>
            <p className="font-mono-main text-[10px] uppercase tracking-[0.3em] text-[#849bff] mb-4">
              For organisers
            </p>
            <h2 className="font-sans-main font-black text-4xl md:text-5xl uppercase tracking-tighter leading-[0.9] text-[#251f18]">
              Got an event coming up?
            </h2>
            <p className="font-sans-main text-lg text-[#251f18]/60 mt-6 leading-relaxed">
              Event organisers can submit a listing to the Newcastle Digest
              Events directory for free. Submissions are reviewed before they
              appear.
            </p>
            <a
              href={SUBMIT_URL}
              className="mt-8 inline-flex items-center gap-2 bg-[#251f18] text-white px-8 py-4 rounded-full font-mono-main text-[10px] uppercase tracking-widest hover:bg-[#849bff] transition-all"
            >
              Submit an event <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div>
            <p className="font-mono-main text-[10px] uppercase tracking-[0.3em] text-[#849bff] mb-4">
              Featured listing
            </p>
            <h2 className="font-sans-main font-black text-4xl md:text-5xl uppercase tracking-tighter leading-[0.9] text-[#251f18]">
              Want more people to see it?
            </h2>
            <p className="font-sans-main text-lg text-[#251f18]/60 mt-6 leading-relaxed">
              A Featured listing is $49 AUD. If approved, it runs from approval
              until the event finishes, with featured treatment in the directory
              and the weekly email for that same run.
            </p>
            <a
              href={FEATURE_URL}
              className="mt-8 inline-flex items-center gap-2 bg-[#849bff] text-white px-8 py-4 rounded-full font-mono-main text-[10px] uppercase tracking-widest hover:bg-[#251f18] transition-all"
            >
              Get your event featured <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 md:px-8 py-16 md:py-24">
        <div className="container mx-auto max-w-3xl">
          <p className="font-mono-main text-[10px] uppercase tracking-[0.3em] text-[#849bff] mb-4">
            Wednesday email
          </p>
          <h2 className="font-sans-main font-black text-4xl md:text-5xl uppercase tracking-tighter leading-[0.9] text-[#251f18]">
            The directory finds what&apos;s on. The email brings Newcastle to you.
          </h2>
          <p className="font-sans-main text-lg text-[#251f18]/60 mt-6 leading-relaxed">
            Newcastle Digest is an independent weekly guide for Newcastle locals.
            Every Wednesday it covers events, food, live music, sport, culture
            and the other things worth knowing about.
          </p>
          <p className="font-sans-main text-base text-[#251f18]/55 mt-4 leading-relaxed">
            After you have picked a show or a market, look up a nearby café,
            restaurant or local business in the{' '}
            <a
              href={DIRECTORY_URLS.home}
              className="text-[#849bff] underline underline-offset-2 hover:opacity-70"
            >
              Newcastle Digest Directory
            </a>
            .
          </p>
          <Link
            href="/subscribe"
            className="mt-8 inline-block font-mono-main text-[10px] uppercase tracking-widest text-[#849bff] hover:opacity-70"
          >
            Get the Wednesday email →
          </Link>
        </div>
      </section>
    </div>
  );
};

function EventRow({ event }: { event: DirectoryEvent }) {
  const when = formatEventWhen(event);
  const place = [event.venueName, event.suburb].filter(Boolean).join(' · ');

  return (
    <li>
      <a
        href={event.url}
        className="group grid gap-2 py-5 sm:grid-cols-[7.5rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-6"
      >
        <span className="font-mono-main text-[10px] uppercase tracking-widest text-[#849bff]">
          {when || 'Date TBA'}
        </span>
        <span className="min-w-0">
          <span className="block font-sans-main font-black text-xl md:text-2xl uppercase tracking-tighter text-[#251f18] group-hover:text-[#849bff] transition-colors">
            {event.name}
          </span>
          <span className="mt-1 block font-sans-main text-sm text-[#251f18]/55">
            {[event.categoryName, place, event.priceLabel].filter(Boolean).join(' · ')}
          </span>
        </span>
        <span className="font-mono-main text-[10px] uppercase tracking-widest text-[#849bff] sm:justify-self-end">
          Details →
        </span>
      </a>
    </li>
  );
}

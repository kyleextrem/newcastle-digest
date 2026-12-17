import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  eventsItemListJsonLd,
  formatEventWhen,
  parseDirectoryHtml,
  type DirectoryEvent,
} from '@/lib/events-directory';

const SAMPLE_ARTICLE = `
<article class="flex h-full gap-3.5 rounded-[24px] bg-white p-4">
  <a class="flex w-16 shrink-0 flex-col items-center justify-center" href="/events/the-christmas-roast-of-super-hubert">
    <span class="kicker text-accent-hover">Fri</span>
    <span class="mt-1 font-sans text-[1.75rem] font-black leading-none tracking-tight text-charcoal sm:text-3xl">18</span>
    <span class="kicker mt-1.5 text-subtle">Dec</span>
  </a>
  <div class="min-w-0 flex-1">
    <p class="kicker text-subtle ">
      <a class="transition-colors hover:text-accent-hover" href="/categories/culture">Culture</a>
    </p>
    <h3 class="mt-1.5 font-sans text-[1.35rem] font-black uppercase">
      <a class="transition-colors hover:text-accent-hover" href="/events/the-christmas-roast-of-super-hubert">The Christmas Roast of Super Hubert</a>
    </h3>
    <p class="mt-2 text-sm leading-5 text-muted">
      <a class="transition-colors hover:text-accent-hover" href="/venues/newcastle-comedy-club">Newcastle Comedy Club</a> · Islington
    </p>
    <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
      <span class="kicker text-subtle">All day</span>
      <span class="kicker text-subtle">$40</span>
    </div>
  </div>
</article>
`;

describe('parseDirectoryHtml', () => {
  it('extracts event cards from directory HTML', () => {
    const events = parseDirectoryHtml(SAMPLE_ARTICLE, 5);
    assert.equal(events.length, 1);
    assert.equal(events[0]?.slug, 'the-christmas-roast-of-super-hubert');
    assert.equal(events[0]?.name, 'The Christmas Roast of Super Hubert');
    assert.equal(events[0]?.venueName, 'Newcastle Comedy Club');
    assert.equal(events[0]?.suburb, 'Islington');
    assert.equal(events[0]?.categoryName, 'Culture');
    assert.equal(events[0]?.priceLabel, '$40');
    assert.equal(events[0]?.isAllDay, true);
    assert.match(events[0]?.startAt || '', /^20\d{2}-12-18$/);
    assert.equal(
      events[0]?.url,
      'https://events.newcastledigest.com/events/the-christmas-roast-of-super-hubert',
    );
  });
});

describe('eventsItemListJsonLd', () => {
  it('returns null when dates are missing', () => {
    const events: DirectoryEvent[] = [
      {
        slug: 'example',
        name: 'Example',
        url: 'https://events.newcastledigest.com/events/example',
        startAt: null,
        endAt: null,
        isAllDay: false,
        timezone: 'Australia/Sydney',
        venueName: null,
        suburb: null,
        categoryName: null,
        priceLabel: null,
      },
    ];
    assert.equal(eventsItemListJsonLd(events, 'https://www.newcastledigest.com/events'), null);
  });

  it('builds ItemList Event entries when dates are present', () => {
    const events: DirectoryEvent[] = [
      {
        slug: 'example',
        name: 'Example Gig',
        url: 'https://events.newcastledigest.com/events/example',
        startAt: '2026-12-18',
        endAt: null,
        isAllDay: true,
        timezone: 'Australia/Sydney',
        venueName: 'The Del',
        suburb: 'Cooks Hill',
        categoryName: 'Live Music',
        priceLabel: 'Free',
      },
    ];
    const schema = eventsItemListJsonLd(events, 'https://www.newcastledigest.com/events');
    assert.ok(schema);
    assert.equal(schema?.['@type'], 'ItemList');
    assert.equal(schema?.numberOfItems, 1);
  });
});

describe('formatEventWhen', () => {
  it('formats calendar dates in en-AU', () => {
    const label = formatEventWhen({
      slug: 'example',
      name: 'Example',
      url: 'https://events.newcastledigest.com/events/example',
      startAt: '2026-12-18',
      endAt: null,
      isAllDay: true,
      timezone: 'Australia/Sydney',
      venueName: null,
      suburb: null,
      categoryName: null,
      priceLabel: null,
    });
    assert.match(label || '', /18/);
    assert.match(label || '', /Dec/i);
  });
});

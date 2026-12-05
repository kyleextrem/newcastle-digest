# Getaways Phase 2 — Completion Report

Local implementation only. **Not committed, pushed or deployed.**

## Summary

`/getaways` is rebuilt as a photography-led discovery platform with a Getaway Finder, destination cards, escape categories, featured editorial, conditional stays/itineraries modules, supporting guides, newsletter CTA and a quiet partnership strip. Thin live content uses conditional rendering; full UI is reviewable at localhost-only `/dev/getaways-landing`.

## Screenshots

| File | What it shows |
|------|----------------|
| `getaways-live-desktop.png` | Live `/getaways` hero with published Hunter Valley photography |
| `getaways-fixtures-desktop-finder.png` | Full Getaway Finder + results (fixture data) |
| `getaways-fixtures-desktop-hero-v2.png` | Fixtures hero brand treatment |
| `getaways-fixtures-mobile-hero.png` | Mobile hero with “A little further from home.” |

Review URLs (local):

- http://localhost:3004/getaways
- http://localhost:3004/dev/getaways-landing

## Schema / content architecture

### Extended (reuse-first)

| Schema | Changes |
|--------|---------|
| `post.travel` | `driveMinutes`, `durationBucket`, `budgetRange`, `petFriendly` |
| `destination` | `shortDescription`, `region`, `driveMinutes`, `driveTimeLabel`, `image` |
| `getawaysSettings` | `heroHeadline` (default *A little further from home.*) |

### Shared enums (`lib/editorial-enums.ts`)

- `DURATION_BUCKET_OPTIONS` / `DurationBucket`
- `BUDGET_RANGE_OPTIONS` / `BudgetRange`

### Discovery helpers (`lib/getaways-discovery.ts`)

- Drive-time parsing + numeric filters
- Duration inference from `durationBucket` or `tripType`
- Destination cards from destination docs **or** derived from posts
- Module selectors for unique stays / itineraries
- Escape category catalogue for Finder + landing

### Forward-compatible fields (not yet UI-filtered)

Budget range, pet friendly, booking/affiliate URLs (existing), sponsored placements (existing). Ready for later maps / saved getaways without schema churn.

## Functionality implemented

- Immersive photographic hero — brand **Getaways**, headline **A little further from home.**
- **Getaway Finder** — max drive time, duration bucket, category; results from structured post fields only
- Destination discovery (photographic cards; empty destinations omitted)
- “Find your kind of escape” — only categories with published posts
- Featured getaway editorial layout
- Unique stays module (conditional)
- Weekend / structured itinerary module (conditional)
- Latest travel guides (supporting; destination filter via `?destination=`)
- Newsletter CTA (existing component; hidden when already subscribed in-browser)
- Subtle tourism/accommodation partnership CTA
- Local fixtures: `lib/getaways-fixtures.ts` + `/dev/getaways-landing` (middleware-blocked off localhost)

## Analytics (additive)

| Event | Purpose |
|-------|---------|
| `getaways_destination_click` | Destination card clicks |
| `getaways_category_select` | Category selection |
| `getaways_finder_interact` | Individual filter changes |
| `getaways_finder_results` | Result counts after filter changes |

Preserved: booking clicks, partnership CTA, `content_group: getaways`, affiliate `rel=sponsored`, SEO JSON-LD / canonical / robots / sitemap paths, article URLs.

## Verification

| Check | Result |
|-------|--------|
| `tsc --noEmit` | Pass |
| `tsx --test` discovery + SEO + analytics | 18/18 pass |
| `next build` | Pass (`/getaways`, `/dev/getaways-landing`, existing getaway slugs) |
| Live `/getaways` | 200; SEO title intact; sections conditionally thin |
| Fixtures landing | Full discovery UI |

## Live content behaviour (today)

Published: 2 getaways, 0 destination documents.

- Hero + Finder + featured + latest guides + partnership: **shown**
- Destination cards: **derived** (Hunter Valley from post metadata)
- Escape categories: only **Weekend escapes** when that is the only typed category present
- Unique stays / itineraries: **hidden** until matching structured content exists
- Multi-destination browse chips: appear when ≥2 destination labels exist on posts

## Remaining content requirements

1. Create Sanity **destination** docs (Hunter Valley, Port Stephens, etc.) with images + `driveMinutes`
2. Backfill `travel.driveMinutes` + `durationBucket` on existing posts (especially the 3-hour roundup)
3. Publish unique-stays / day-trip / food-wine guides to unlock modules and Finder depth
4. Optional: set `getawaysSettings.heroHeadline` / hero support copy in Studio
5. Replace fixture placeholder imagery with real travel photography when publishing stays

## Limitations

- Fixture destination/stay images reuse existing local marketing assets (not travel photography)
- Newsletter CTA may not appear if the browser session is already marked subscribed
- Budget / pets / maps / saved getaways are schema-ready only
- Drive-time filter excludes posts without parseable/numeric drive data when a max distance is selected
- Studio schema changes need a Studio deploy/refresh for editors to see new fields

## Approval gate

Awaiting approval before commit, push or deploy.

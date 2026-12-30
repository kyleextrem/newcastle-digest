# GrokBot authoring specification

GrokBot maintains regularly updated Journal guides, especially:

- `/journal/newcastle-markets-guide`
- `/journal/newcastle-gig-guide`

This repository does **not** contain the GrokBot source. Weekly updates appear to write into Sanity outside this app. The guidance below is the required compatibility contract for future automation changes.

## Safe update method

Prefer **field-specific Sanity patches**. Do not `createOrReplace` the whole document.

Allowed fields for weekly guide refreshes:

- `body`
- `updatedAt`
- `excerpt` only when the summary has genuinely changed
- `seoDescription` only when the summary has genuinely changed

Never modify:

- `slug`
- `publishedAt`
- `section`
- `contentKind`
- `isEvergreenGuide`
- `isPaidContent`
- `paidContentLabel`
- `relatedPosts`
- `directoryBusinesses`
- `category`
- `author`
- `coverImage` unless editorial intentionally replaces it
- `seoTitle` unless editorial intentionally revises it
- any advertiser, campaign, or sponsorship document
- Journal or Getaways settings documents

Sponsorship is stored on `commercialCampaign` and `advertiser` documents, not inside Portable Text. Keeping sponsor data off `body` means weekly guide rewrites cannot wipe commercial placements.

## Exact field names used by the website

| Sanity field | Purpose |
|---|---|
| `publishedAt` | Original publication datetime. Never rewrite for recency. |
| `updatedAt` | **Canonical editorial update datetime** for guides/getaways. Used on article templates, Journal cards and sitemap `lastmod` via `coalesce(updatedAt, _updatedAt, publishedAt)`. |
| `_updatedAt` | Sanity system mutation timestamp only. Fallback when `updatedAt` is empty. Do not write this field. |
| `contentKind` | `editorial` \| `guide` \| `review` \| `sponsored-feature` |
| `isEvergreenGuide` | Boolean. Standing local guides that should stay prominent. |
| `standfirst` | Optional short introduction under the title. |
| `section` | `journal` \| `getaways` (blank legacy Journal posts are treated as Journal). |
| `tripType` | Getaways only. See accepted enum values below. |
| `travel` | Getaways object: `destinationName`, `region`, `driveTimeFromNewcastle`, `recommendedDuration`, `suitableFor`, `indicativeBudget`, `priceVerifiedAt`, `officialWebsite`, `bookingUrl`, `bookingLabel`, `commercialReferral` |
| `destination` | Reference to a `destination` document. |
| `visitStatus` | `visited` \| `researched` \| `hosted` \| `paid-partnership` |
| `visitDisclosure` | Optional custom disclosure text. |

Source of truth for enums: `lib/editorial-enums.ts` (shared by Studio schema and frontend labels).

## New editorial fields GrokBot may populate

| Field | Guidance |
|---|---|
| `contentKind` | Set Markets Guide and Gig Guide to `guide`. |
| `isEvergreenGuide` | `true` for standing local guides that should stay prominent. |
| `updatedAt` | Set to the Wednesday refresh timestamp whenever the guide body changes. |
| `standfirst` | Optional short introduction. Leave alone if already set editorially. |
| `relatedPosts` | Do not overwrite. Manual editorial references win. |

## Accepted `tripType` values

Canonical Studio values (write only these):

- `unique-stays`
- `weekend-escapes` ← **canonical weekend value**
- `day-trips`
- `food-wine`
- `family`
- `romantic`
- `outdoor`
- `wellness`
- `hotels`
- `food-drink`
- `road-trips`
- `things-to-do`
- `itineraries`
- `couples`
- `luxury`
- `budget`

Legacy value retained for rendering only (do not write):

- `weekend-trips` — superseded by `weekend-escapes`. Existing documents still display correctly.

Accepted `travel.region` values:

- `hunter-valley`
- `port-stephens`
- `central-coast`
- `barrington-tops`
- `mid-north-coast`
- `other`

## Getaways travel metadata

GrokBot should leave Getaways travel fields alone unless a dedicated travel-update workflow is approved:

- `travel.*`
- `visitStatus`
- `visitDisclosure`
- `tripType`
- `destination`

## SEO metadata

- Preserve existing `seoTitle` and `slug`.
- Only patch `seoDescription` when the guide summary meaningfully changes.
- Do not invent fresh publication dates to force recency.

## Required automation change outside this repo

If GrokBot currently replaces whole Sanity documents, update it to patch only authorised fields before the next sponsored-guide campaign goes live. Confirm the change in the GrokBot repository or automation config; this website cannot verify that update by itself.

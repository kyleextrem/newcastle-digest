# Editorial operations guide

## Feature Journal content

1. Open Studio → **Editorial → Journal settings**.
2. Set **Lead featured article** (`leadFeatured`) and up to two **Secondary featured articles** (`secondaryFeatured`).
3. Order **Essential Newcastle guides** (`essentialGuides`) by dragging the reference list.
4. Add **Seasonal promotions** (`seasonalGuides`) with optional start/end datetimes. When the window ends, the article stays live; only the seasonal placement disappears.
5. Publish the settings document.

If featured references are missing or unpublished, the site falls back to recent Journal articles.

Document ID: `journalSettings`.

## Manage Getaways

1. Open Studio → **Editorial → Getaways settings**.
2. Choose the **Lead featured getaway** (`leadFeatured`) and optional supporting articles (`secondaryFeatured`).
3. Optional: set **SEO title** / **SEO description** for `/getaways`. Defaults cover Newcastle weekend-getaway search intent.
4. On each Getaways post, use the **Travel** group for destination, drive time, trip type, booking links and visit status. Leave fields blank when they do not apply.
5. For affiliate or paid referral booking links, turn on **Commercial referral / affiliate**. This adds `rel="sponsored"`, shows a disclosure, and tracks clicks as affiliate.
6. In body text, mark individual affiliate links with **Sponsored or affiliate link** on the link annotation when needed.
7. Publish.

Document ID: `getawaysSettings`.

Destination filters appear on `/getaways` only once enough destination-linked articles exist.

### Getaways distribution UTMs

Use these consistent parameters so GA4 can separate acquisition sources:

- Newsletter: `utm_source=newsletter&utm_medium=email&utm_campaign=getaways`
- Instagram: `utm_source=instagram&utm_medium=social&utm_campaign=getaways`

Example: `https://www.newcastledigest.com/getaways/hunter-valley-weekend-from-newcastle?utm_source=newsletter&utm_medium=email&utm_campaign=getaways`

### Google Search Console URLs

Inspect these production URLs after publishing or SEO changes:

- `https://www.newcastledigest.com/getaways`
- `https://www.newcastledigest.com/getaways/hunter-valley-weekend-from-newcastle`
- `https://www.newcastledigest.com/getaways/weekend-getaways-within-3-hours-of-newcastle`
- `https://www.newcastledigest.com/sitemap.xml`
- `https://www.newcastledigest.com/robots.txt`

### Trip type

- Canonical weekend value: **`weekend-escapes`**
- Do not use the legacy value `weekend-trips` for new content
- Full accepted list: see `docs/grokbot-editorial-fields.md` and `lib/editorial-enums.ts`

### Editorial update dates

- Use post field **`updatedAt`** (“Last substantive update”) whenever a guide or getaway is meaningfully revised
- Website display and sitemap `lastmod` prefer `updatedAt`, then Sanity `_updatedAt`, then `publishedAt`
- Do not rewrite `publishedAt` to fake freshness

## Configure sponsorship campaigns

1. Create or update an **Advertiser** under Commercial.
2. Create a **Commercial campaign** with:
   - campaign type and placement type
   - target articles and/or category
   - start and end datetimes (Australia/Sydney editorial reasoning; stored as ISO instants)
   - approval status `Approved`
   - optional creative, CTA and copy
3. Leave **Paused** off for live campaigns.
4. Publish.

Public rules:

- Draft, paused, inactive advertiser, or out-of-window campaigns never render.
- Individual article/guide sponsorship beats category sponsorship.
- `isPaidContent` on a post is a permanent disclosure and survives campaign expiry.
- Guide sponsorships use the presenting-partner placement and do not relabel the whole guide as a sponsored article.
- Studio blocks overlapping exclusive campaigns that share the same category or the same target article while both are approved/active.

Local-only sponsorship demos (never written to production Sanity):

- Open `http://localhost:3004/dev/sponsorship-fixtures`

## GrokBot-safe fields

Weekly guide automation must patch only authorised fields. See `docs/grokbot-editorial-fields.md`.

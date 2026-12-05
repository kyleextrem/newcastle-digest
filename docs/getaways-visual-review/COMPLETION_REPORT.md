# Getaways — Visual and UX refinement

Local only. **Not committed, pushed or deployed.**

## Summary

The published `/getaways` page now reads as one travel story: a lighter Merewether hero with Stay local / Hit the road / Fly away navigation, a finder that behaves like a travel tool, one road-trip editorial while the guide library is small, the existing backyard layout, and a photographic Fly away collection. Developer-facing copy is gone from the public page. SEO, Sanity, analytics, affiliates and the flight directory are unchanged in behaviour.

## The earlier HTTP 500

The `/getaways` 500 and `TypeError: Cannot read properties of undefined (reading 'call')` came from a broken development server, not from application code. The log shows a missing `.next` webpack cache and a Next.js devtools client-manifest error (`segment-explorer-node.js#SegmentViewNode`) after `.next` was wiped while `next dev` was still running.

A fresh production server (`next build` then `next start`) serves `/getaways` with a 200. The page title, finder, backyard, fly collection and road editorial all render. Spring school holidays is absent.

## What changed

- **Hero.** Merewether Beach photograph (not the Hunter Valley cover). Lighter gradient. Shorter block. Journey links. Support line is the requested sentence, with the existing SEO keywords in the same paragraph.
- **Finder.** Heading “Find your next escape”. Larger Stay local / Road trip / Fly away controls with icons. Taller filter chips and larger result photos. Filters, analytics and result logic are the same.
- **Road trips.** With fewer than four Getaways articles, featured guide and latest guides share one “Weekends worth the drive.” spread. Separate featured, stays, itinerary and latest modules stay in the codebase and return once the library reaches four guides. Live Newcastle currently has two guides, so they appear once.
- **Destinations.** The “Where next?” grid stays hidden until there are at least three destination cards. Live content has one, so it is hidden.
- **Local discovery.** `discoveryExpiresAt` on posts, plus a dated fallback. The spring 2026 school-holidays guide (ended 9 October 2026) is out of recommendations. Markets, pubs, date nights and Christmas 2026 remain.
- **Fly away.** Licensed destination photography replaces airport-code placeholders for the featured set. Singapore is labelled “Via Bali”, not non-stop. Dark section kept. Directory page unchanged in structure.
- **Copy.** Removed “published guides and verified destination records”, “empty categories stay hidden”, “supporting the discovery experience” and the Journal URL note.

## Photography

| File | Place | Licence |
|------|--------|---------|
| `public/getaways/hero-merewether.jpg` | Merewether Beach, Newcastle | Wikimedia Commons, CC BY-SA 4.0 |
| `destinations/bali.jpg` | Ulun Danu Beratan, Bali | Unsplash Licence |
| `destinations/singapore.jpg` | Marina Bay, Singapore | Unsplash Licence |
| `destinations/melbourne.jpg` | Flinders Street, Melbourne | Unsplash Licence |
| `destinations/sydney.jpg` | Sydney Opera House | Unsplash Licence |
| `destinations/hobart.jpg` | Hobart waterfront | Wikimedia Commons, CC BY 4.0 |
| `destinations/perth.jpg` | Elizabeth Quay, Perth | Wikimedia Commons, CC BY-SA 4.0 |
| `destinations/brisbane.jpg` | Brisbane River | Wikimedia Commons, CC BY-SA 4.0 |
| `destinations/gold-coast.jpg` | Surfers Paradise | Wikimedia Commons, CC BY-SA 4.0 |
| `destinations/canberra.jpg` | Parliament House, Canberra | Wikimedia Commons, CC BY-SA 4.0 |
| `destinations/lord-howe.jpg` | Lord Howe Island lagoon | Wikimedia Commons, CC BY-SA |

Adelaide and Narrabri have no suitable licensed frame yet, so those finder rows fall back to type rather than a misleading photograph. Cairns stays excluded.

## Verification

| Check | Result |
|-------|--------|
| `tsc --noEmit` | Pass |
| Tests (discovery, SEO, analytics, flights) | 29/29 pass |
| `npm run build` | Pass |
| Production `next start` `/getaways` | 200, published content |
| Spring holidays on the page | Absent |
| Singapore service label | Via Bali |
| Desktop and mobile hero | Screenshots below |

Screenshots:

- `screenshots/getaways-desktop-hero.png`
- `screenshots/getaways-mobile-hero.png`

Review: http://localhost:3004/getaways

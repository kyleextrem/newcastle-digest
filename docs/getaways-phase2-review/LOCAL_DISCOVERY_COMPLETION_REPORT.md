# Getaways — Local Discovery Integration

Local implementation only. **Not committed, pushed or deployed.**

## Summary

Phase 2 Getaways discovery is retained and expanded so the Finder and landing stay engaging with only two Getaways articles, by selectively including **existing published Journal guides** under editor control. Journal posts keep `/journal/...` URLs and canonicals.

## Screenshots

| File | What it shows |
|------|----------------|
| `getaways-local-backyard-desktop.png` | “Explore your own backyard” editorial section |
| `getaways-finder-with-journal-desktop.png` | Finder with Stay local + Journal results |
| `getaways-local-backyard-mobile.png` | Mobile backyard section |

Review: http://localhost:3004/getaways

## What shipped

### Local discovery section
- Title: **Explore your own backyard**
- Copy: *You don't have to go far. Rediscover Newcastle and the surrounding region with our local guides.*
- Asymmetric photography-led layout (lead + side cards + strip), theme labels derived from category/slug
- Links to original Journal URLs only; no fabricated articles

### Sanity controls (`getawaysSettings`)
- `localDiscoveryHeading` / `localDiscoveryCopy`
- `localDiscoveryArticles[]` — ordered Journal refs for the backyard section
- `finderJournalArticles[]` — Journal refs eligible for Getaway Finder (falls back to local discovery list)

Until Studio curation is set, the site uses a **curated default slug allowlist** of known published Journal guides (`DEFAULT_LOCAL_DISCOVERY_SLUGS`). Only posts that exist and are published appear.

### Getaway Finder
- Includes Getaways posts + editor-approved Journal articles
- New **Stay local** drive filter
- Journal results labelled and linked to `/journal/...`
- Categories/durations inferred from structured metadata / category mapping
- Empty state offers Stay local, clear filters, and jump to backyard section
- Filter chips only show categories present in the finder pool

### Analytics
- `getaways_local_discovery_click` for backyard article clicks
- Existing finder / destination / category events preserved

## Verification

| Check | Result |
|-------|--------|
| `tsc --noEmit` | Pass |
| Unit tests (discovery + SEO + analytics) | **20/20** |
| `next build` | Pass |
| Live `/getaways` | 200; backyard + Finder with Journal links |

## Live content observed

- 2 Getaways articles + 5 published Journal guides from the default allowlist currently resolve (markets, spring holidays, pubs/games, date nights, Christmas). Missing allowlist slugs are skipped automatically.
- Finder shows **7 matches** (2 getaways + 5 journal) on Any distance
- CollectionPage JSON-LD still lists Getaways articles only (no competing Journal canonicals)

## Editor next steps

1. In Getaways settings, optionally reorder/replace `localDiscoveryArticles`
2. Optionally set `finderJournalArticles` if Finder should differ from the backyard list
3. Prefer evergreen local guides (markets, outdoors, family, food) over time-sensitive pieces when curating

## Limitations

- Default allowlist is a temporary bridge until Studio lists are curated
- Journal category → escape-category mapping is heuristic when `tripType` is absent
- Some allowlisted slugs may not exist / not be published; they are omitted, not invented

## Approval gate

Awaiting approval before commit, push or deploy.

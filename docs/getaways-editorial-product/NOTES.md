# Getaways editorial product pass

Not deployed. Review at the local production build before commit.

## What changed

The landing page is now a magazine sequence: hero, one featured Getaways article, then a single editorial collection called “Where to next?”. Filters update that collection. They no longer open a second list of small cards.

Default “All getaways” shows published Getaways articles only. The featured article is not repeated in the grid. Journal pieces stay in Stay local and in the backyard section. Airport routes appear in Fly away and in the existing flight section and directory.

## Sanity

No new document type. Existing fields already cover this pass:

- `getawaysSettings.leadFeatured` chooses the featured article. If it is empty, the site uses the latest published Getaways post.
- `secondaryFeatured` remains available for a future supporting pair. The homepage grid does not repeat the lead.
- `tripType` now includes `coastal`, alongside the existing weekend, unique-stay, day-trip, food, outdoor, family and romantic values.
- `contentKind` of `sponsored-feature`, or `isPaidContent`, labels a card “Partner feature” (or the article’s own paid label). Empty sponsor slots are not rendered.
- Local discovery and seasonal expiry are unchanged.

Editors publish a normal Getaways post, set trip type and travel summary, and optionally set Lead featured getaway. Collections appear on the homepage only when at least two photographed Getaways share that trip type.

## Layout

One story sits as a photograph with text underneath. Two sit side by side. Three lead with one full-bleed card. Six use a regular photographic grid. Twelve and thirty use a tighter grid so the page stays a magazine rather than a stack of empty rows.

## Still limited

- Adelaide and Narrabri still have no licensed photograph, so Fly away lists them as text rather than empty image panels.
- Photographic collection tiles stay hidden until two published, photographed guides share a trip type. With the current two guides, that strip is off.
- Unique stays, itineraries and the latest-guides modules remain in the codebase and are not mounted on the homepage, because the collection already shows those articles.
- The newsletter is the existing Newcastle Digest subscription. Copy states it is not a separate travel list.

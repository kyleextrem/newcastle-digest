# Getaways — Fly from Newcastle — Completion Report

Local implementation only. **Not committed, pushed or deployed.**

## Summary

Getaways now supports three discovery journeys — Stay local, Road trip, and Fly away — with a photography-led “A little further afield.” module on `/getaways`, a crawlable `/getaways/flights-from-newcastle` directory, Finder transport modes + flight filters, extended destination schema fields, verified NTL route catalogue (Sanity fallback), and additive flight/transport analytics. Prior Phase 2 SEO, Journal local discovery, affiliates and conditional modules are preserved.

## Review URLs (local)

- http://localhost:3004/getaways
- http://localhost:3004/getaways/flights-from-newcastle
- http://localhost:3004/dev/getaways-landing (fixtures)

## Screenshots

| File | What it shows |
|------|----------------|
| `screenshots/flights-directory-desktop.png` | Flights directory H1, disclaimer, Bali non-stop + Singapore via-stop |
| `screenshots/flights-directory-tablet.png` | Tablet-width flights directory hero |
| `screenshots/flights-directory-mobile.png` | Mobile flights directory hero |
| `screenshots/finder-fly-mode-desktop.png` | Finder Fly away mode with duration / scope / non-stop / category filters |
| `screenshots/fly-away-section-desktop.png` | Fixture landing Fly Away editorial module |
| `screenshots/live-fly-away-desktop.png` | Live `/getaways` Fly Away module (Bali lead + side destinations) |
| `screenshots/finder-fly-away-desktop.png` | Fixtures hero (transport journey context) |

## Schema changes (`destination`)

Extended existing destination document (no duplicate content type):

| Field | Purpose |
|-------|---------|
| `transportModes` | `local` / `drive` / `fly` |
| `departureAirport` | Defaults to `NTL` |
| `destinationAirportIata` | Destination IATA |
| `flightMinutes` / `flightDurationLabel` | Approximate outbound duration |
| `flightServiceType` | `non-stop` / `via-stop` / `connecting` |
| `viaAirportIata` / `viaAirportName` | Via-stop detail |
| `flightScope` | Domestic / international |
| `airlines` | Operating airlines |
| `seasonal` / `seasonalNote` | Seasonal availability |
| `routeStatus` | `active` / `upcoming` / `suspended` / `discontinued` |
| `officialSourceUrl` / `flightVerifiedAt` | Source + last verified |
| `featuredFlight` | Landing module control |
| `relatedGetaways` | Related Getaways articles |
| `officialWebsite` / `bookingUrl` / `bookingLabel` / `commercialReferral` | Optional approved commercial links |

Destinations can exist without published articles. Active catalogue falls back to verified seed data when Sanity has no `fly` destinations.

## Verified destination data

**Primary source:** [Newcastle Airport — Our Destinations](https://www.newcastleairport.com.au/flights/our-destinations)  
**Verified at:** 5 December 2026 (`lib/ntl-flight-destinations.ts`)

### Active (shown)

| Destination | IATA | Service | Notes |
|-------------|------|---------|-------|
| Bali | DPS | Non-stop | Jetstar |
| Singapore | SIN | Via-stop | Via Bali (DPS) — not presented as non-stop |
| Perth | PER | Non-stop | QantasLink |
| Melbourne | MEL | Non-stop | Jetstar, QantasLink, Virgin Australia |
| Hobart | HBA | Non-stop | Seasonal |
| Brisbane | BNE | Non-stop | |
| Gold Coast | OOL | Non-stop | |
| Adelaide | ADL | Non-stop | |
| Canberra | CBR | Non-stop | |
| Sydney | SYD | Non-stop | Seasonal |
| Lord Howe Island | LDH | Non-stop | Eastern Air Services |
| Narrabri | NAA | Non-stop | FlyPelican |

### Suspended (recorded, not shown as available)

| Destination | Status |
|-------------|--------|
| Cairns (CNS) | Suspended — airport states not operating this season |

No flight prices, schedules, availability or affiliate booking URLs were fabricated. Official destination links point to Newcastle Airport. Editorial descriptions are original. Destination photography uses related Getaways covers when available; otherwise typography / IATA placeholders until licensed assets are uploaded in Sanity.

## Landing + directory

- **Landing module:** “A little further afield.” + supporting copy; featured destinations; link to full directory; airline confirmation note; no affiliation claim.
- **Directory page:** H1 “Where Can You Fly From Newcastle Airport?”; domestic + international groups; durations, airlines, seasonal notes, guide links when matched, official source links; last-verified date; canonical, Open Graph, breadcrumbs, CollectionPage + BreadcrumbList JSON-LD; sitemap entry.

## Getaway Finder

Transport modes: Stay local / Road trip / Fly away.

Fly filters:

- Maximum flight duration
- Domestic or international
- Getaway category
- Non-stop only

Verified destination records appear without requiring a published Getaways article. Journal + Getaways article discovery for local/drive modes is unchanged.

## Analytics (additive)

| Event | When |
|-------|------|
| `getaways_transport_mode_select` | Transport chip / fly-away CTA |
| `getaways_flight_destination_click` | Destination / guide / official clicks |
| `getaways_flight_booking_click` | Booking link when present |

Existing Getaways SEO, finder, local discovery and affiliate events retained. Partnership CTA remains quiet (no empty ad placements). Copy states Newcastle Digest is not affiliated with Newcastle Airport or any airline.

## Verification

| Check | Result |
|-------|--------|
| `tsc --noEmit` | Pass |
| `tsx --test` (discovery + SEO + analytics + flights) | 28/28 pass |
| `npm run build` | Pass (`/getaways/flights-from-newcastle` static) |
| Desktop / tablet / mobile review | Screenshots captured |
| Singapore via-stop / Cairns excluded | Confirmed in UI + tests |

## Key files

- `sanity/schemas/destination.ts`
- `lib/ntl-flight-destinations.ts`
- `lib/getaways-flights.ts`
- `components/getaways/FlyAwaySection.tsx`
- `components/getaways/FlightDirectory.tsx`
- `components/getaways/GetawayFinder.tsx`
- `components/getaways/GetawaysLanding.tsx`
- `app/getaways/flights-from-newcastle/page.tsx`
- `app/sitemap.ts`
- `lib/analytics.ts`

## Follow-ups (optional, not blocking)

1. Upload licensed destination photography into Sanity destination documents and mark `featuredFlight`.
2. Add approved airline/airport affiliate URLs only when contracts exist.
3. Publish destination guides for high-interest routes (Bali, Melbourne, Hobart, Lord Howe).

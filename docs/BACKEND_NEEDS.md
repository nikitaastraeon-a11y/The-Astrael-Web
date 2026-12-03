# What The Astrael needs from a backend

This repo is **frontend only**. Astrology calculations come from the existing
**Render API** (`NEXT_PUBLIC_ASTRAEON_API_URL`, default `https://astraeon-astrology-api.onrender.com`).
Everything else (accounts, orders, payments, waitlist, memberships) is **mocked in the
browser** through `src/lib/demoStore.ts` (localStorage, key prefix `the-astrael.demo.v1.`).
Each item below is a mock that has to become a real service when the new backend replaces Render.

Run fully offline with `NEXT_PUBLIC_ASTRO_DATA_MODE=mock` (all astrology data from `src/lib/mockAstrology.ts`).

## 1. Astrology API (Render today, new backend later)

All calls go through `src/lib/astraeonApi.ts`, so moving hosts is one env var.

| Endpoint | Used by | Status |
|---|---|---|
| `POST /kundli`, `/chart`, `/navamsa`, `/dasha` | Vedic chart, Navamsa studio, Synastry | Live on Render |
| `POST /transits` | Today, Transits, horoscope readings | Live on Render |
| `POST /astrocartography` | ACG map and ACG poster | Live on Render |
| `POST /rectification` | Birth time rectification | Live on Render (the studio currently runs its local engine) |
| `POST /geocode` | City search fallback | Live on Render |
| `POST /human-design` | Human Design studio | **Missing.** The studio uses a labelled local preset until this exists. |

Needed next:
- **Human Design endpoint** (type, authority, profile, defined centres, gates, channels).
- **Daily horoscope content** per Moon sign, if readings should be written or reviewed by Nikita instead of generated from transits in the browser.
- **Star positions (point 24, for Rounak).** The star map does *not* need the backend today: it uses a bundled catalog of about 5,000 stars down to magnitude 6 (`src/data/birthsky/stars.6.json`) and computes positions locally for any moment and place. Only a deeper catalog (fainter stars, deep-sky objects, proper motion over centuries) would need a server endpoint, for example `GET /stars?ra&dec&fov&mag`.

## 2. Accounts and profiles
Mock: `src/contexts/AuthContext.tsx` stores profiles and the session in localStorage, with no password.
- Sign up, sign in (email magic link or password), sign out, session tokens.
- Profile: name, email, saved birth details (date, time, city, lat/lng, timezone).
- Saved kundlis per user (VedicChart writes `kundli.<userId>`).
- Roles: an **admin** role for `/admin/newsletter` (today any signed-in user can open it).
- Auto-fill: every form (waitlist, checkout, Letters, ACG, posters) already reads the profile; the API only has to return it.

## 3. Shop and orders
Mock: `src/data/etsySnapshot.ts` (static catalog), `src/lib/commerce.ts` (cart in localStorage).
- Product catalog API: id, title, category, description, price, **images hosted by us** (several items still show the logo placeholder, and some images load from Etsy's CDN).
- Cart (optional server cart for cross-device), order creation, order status, order history in the account page.
- **Account dashboard** (`/dashboard`, `src/views/Dashboard.tsx`, readers in `src/lib/account.ts`) already shows order history, an order page and a library. It needs:
  - `GET /me/orders` and `GET /me/orders/:id`, matched by account, not by email in the browser (today `ordersFor()` filters localStorage by email).
  - An order **status** field set by Nikita: `received` → `preparing` → `delivered` (`complete` for instant digital items). The UI already prefers a stored `status`; without one every reading shows "Received".
  - Delivered reading PDFs attached to the order, so they can be downloaded from the library and not only from email.
  - `PATCH /me` (name), and account deletion that keeps order records for fulfilment and tax.
- **Report intake is collected at checkout** (see `ReportCheckout` in `src/views/Checkout.tsx`); the backend must store it with the order and route it to Nikita:
  - who the reading is for (`gift` flag), name, birth date, birth time or "time unknown", birth place (label, lat/lng, timezone)
  - partner's birth details for the Synastry Reading
  - per-report answers: the question (Ask a Question), life events with dates (Birth Time Rectification), places being considered (Astrocartography Atlas). The list lives in `src/data/reportIntake.ts`.
  - an optional note for Nikita
- Order confirmation email with these details, and a way for the buyer to correct them (reply-to or a link).
- Transactional email: order confirmation, report delivery.

## 4. Payments
Mock: "Complete demo payment" button and a non-payable sample UPI QR.
- India: Razorpay or UPI (real dynamic QR, UPI intent), INR.
- International: Stripe (cards, Apple/Google Pay), local currency.
- Payment webhooks that mark orders paid and grant access. **Access must be granted by the server**, never by the browser.
- Live exchange rates (today `regions` in `commerce.ts` has fixed demo rates).

## 5. Country and currency (point 31)
Visitors cannot choose a currency; it follows their location.
Now (frontend only): `detectRegion()` in `commerce.ts` calls **https://api.country.is** (free, no key, returns `{ "country": "IN" }`) once per 12 hours and caches the result; until it answers, the device timezone and locale are used. `NEXT_PUBLIC_MOCK_IP_COUNTRY` forces a country for testing.
- Note: this sends the visitor's IP address to country.is. Replace it with our own endpoint.
- Backend: `GET /geo` → `{ "country": "IN" }`, read from the `x-vercel-ip-country` header (Vercel Edge Middleware or a function). Swap the URL in `detectRegion()`.
- Backend: live exchange rates (`GET /rates`), or prices set per currency. Today `regions` has fixed demo rates.
- **Charge in the same currency that was shown**, and decide the country on the server too (the browser value can be changed).

## 6. Paid features: artwork downloads and rectification
Mock: `requestPurchase()` / `unlockArtwork()` in `commerce.ts` record purchases in localStorage.
- **Museum artwork:** today the browser holds the clean artwork, so the paywall can be bypassed with dev tools. The backend should render the final high-resolution file (or sign a short-lived download URL) only after payment. Previews keep the on-screen watermark.
- **Rectification:** the rectified time is computed in the browser and only hidden in the UI. The server should compute it and return it only after payment.
- Entitlements per user: which artworks, rectifications and memberships they own.

## 7. Letters from The Astrael (membership)
Mock: `hasAccess("letters")`, stickers served from `public/stickers/`.
- Monthly subscription billing (create, renew, cancel, failed payment).
- Monthly content: the digital letter, sticker sheet and sky calendar, released per month and gated to members.
- Email delivery of each month's letter.

## 8. Waitlist and contact
Mock: `app-waitlist` in localStorage.
- Store app waitlist sign-ups (dedupe by email), export, and send a confirmation email.

## 9. SEO and hosting
Done in the frontend: per-route title, description, canonical, Open Graph and robots tags (`src/lib/seo.ts`, `src/lib/metadata.ts`); private pages are `noindex`; `sitemap.xml` is generated at build when `NEXT_PUBLIC_SITE_URL` is set.
- Set `NEXT_PUBLIC_SITE_URL` to the production domain (GitHub environment variable).
- Public routes are rendered to HTML at build time by Next.js (static export), with per-page share images.

## 10. Reviews
Mock: two verbatim Etsy reviews in `etsySnapshot.ts`.
- A reviews feed (synced from Etsy or collected on site) so the home page can show more than two.

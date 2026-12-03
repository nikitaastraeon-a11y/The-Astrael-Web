# The Astrael

Vedic astrology site: birth chart, horoscope, star map, keepsake sky art, shop and letters.

Built with Next.js (App Router, static export), TypeScript, React, Tailwind CSS and shadcn-ui. Deployed to Cloudflare Pages.

## Getting started

Needs Node.js 22+.

```sh
npm i
npm run dev
```

## Commands

- `npm run dev` runs Next.js on :5173 (`dev:qa`, `dev:prod` pick the env file).
- `npm run build` writes the static site to `out/` (every page is rendered to HTML), then adds the old-product redirects to `out/_redirects`. Deploy `out/` to Cloudflare Pages (CI does this: `.github/workflows/deploy.yml`).
- `scripts/smoke.mjs <url>` loads every route in Chromium and reports console and hydration errors (`SMOKE_FUTURE=1` simulates another timezone, locale and date). `scripts/flow-test.mjs` checks navigation, theme, sign-up and the account area.

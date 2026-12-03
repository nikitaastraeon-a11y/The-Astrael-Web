# Environments

| Env | Branch | Mode | Env file | Cloudflare Pages deployment | Indexed by search |
|---|---|---|---|---|---|
| **production** | `main` | `production` | `.env.production` | Production | yes |
| **qa** | `qa` | `qa` | `.env.qa` | Preview (stable branch URL) | no |
| **dev** | `dev` (and feature-branch previews) | `development` | `.env.development` | Preview (stable branch URL) | no |

## Flow

```
feature/* ──PR──▶ dev ──PR──▶ qa ──PR──▶ main
```

Branch features off `dev`. Promote by PR: `dev → qa` when it's ready to test, `qa → main` to release. Hotfixes branch off `main` and get merged back into `qa` and `dev`.

## How the mode is chosen

- **CI:** `.github/workflows/deploy.yml` builds with `npm run build` (Next.js static export to `out/`) and uploads it to Cloudflare Pages. `main` → production; everything else is built as `staging` (noindex, no sitemap).
- **Locally:**

  | Command | Mode |
  |---|---|
  | `npm run dev` / `npm run build:dev` | development |
  | `npm run dev:qa` / `npm run build:qa` | qa |
  | `npm run dev:prod` / `npm run build` | production |

In code, read the current env from `src/lib/env.ts` (`APP_ENV`, `IS_PROD`). Outside production, the site sends `noindex` in the HTML of every page (`src/lib/metadata.ts`) and in `robots.txt`.

## Variables

| Var | Purpose |
|---|---|
| `NEXT_PUBLIC_APP_ENV` | `production` / `qa` / `dev` |
| `NEXT_PUBLIC_ASTRAEON_API_URL` | Astrology API base URL |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin; also turns on `sitemap.xml` (set it in production only) |
| `NEXT_PUBLIC_ASTRO_DATA_MODE` | `mock` serves demo data instead of calling the API |
| `NEXT_PUBLIC_MOCK_IP_COUNTRY` | Forces the pricing region (testing) |

Precedence, highest first: shell / CI vars → `.env.local` → `.env.<mode>`.

Every `NEXT_PUBLIC_*` value ends up in the public JS bundle, so the committed `.env.*` files only hold public config. Put secrets in the GitHub environment variables / Cloudflare dashboard or in your own gitignored `.env.local`. `.env.example` lists the overrides you can use locally.

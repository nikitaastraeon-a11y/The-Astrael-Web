# Environments

| Env | Branch | Vite mode | Env file | Vercel deployment | Indexed by search |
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

- **Vercel:** `vercel.json` runs `npm run build:vercel` → [`scripts/vercel-build.mjs`](../scripts/vercel-build.mjs), which maps `VERCEL_GIT_COMMIT_REF` to a mode (`main` → production, `qa` → qa, else development).
- **Locally:**

  | Command | Mode |
  |---|---|
  | `npm run dev` / `npm run build:dev` | development |
  | `npm run dev:qa` / `npm run build:qa` | qa |
  | `npm run dev:prod` / `npm run build` | production |

In code, read the current env from `src/lib/env.ts` (`APP_ENV`, `IS_PROD`). Outside production, the site sends `noindex` both in the initial HTML and from `RouteSeo`.

## Variables

| Var | Purpose |
|---|---|
| `VITE_APP_ENV` | `production` / `qa` / `dev` |
| `VITE_ASTRAEON_API_URL` | Astrology API base URL |
| `VITE_SITE_URL` | Canonical origin; also turns on `sitemap.xml` (set it in production only) |
| `VITE_ASTRO_DATA_MODE` | `mock` serves demo data instead of calling the API |
| `VITE_MOCK_IP_COUNTRY` | Forces the pricing region (testing) |

Precedence, highest first: shell / Vercel dashboard vars → `.env.local` → `.env.<mode>`.

Every `VITE_*` value ends up in the public JS bundle, so the committed `.env.*` files only hold public config. Put secrets in the Vercel dashboard (Settings → Environment Variables, scoped to Production or Preview + branch) or in your own gitignored `.env.local`. `.env.example` lists the overrides you can use locally.

# The Astrael web

## Design system: one global theme, every page

Every page and every new feature uses the global website styling. No page gets
its own palette, its own light/dark switch, or its own look. If something new
seems to need a style that doesn't exist, add it to the shared stylesheets
below, not to the page.

**Where the theme lives**
- `src/index.css`: the colour tokens (`--background`, `--foreground`, `--card`,
  `--muted-foreground`, `--border`...) for light (paper) and `.dark` (paper at night).
- `src/styles/astrael.css`: the brand tokens (`--al-ink`, `--al-paper`, `--al-card`,
  `--al-muted`, `--al-line`, `--al-gold`, `--al-accent`, `--al-star`, `--al-night`) and the
  `al-*` components: `al-page`, `al-btn`, `al-btn al-ghost`, `al-btn al-light`, `al-link`,
  `al-eyebrow`, `al-intro`, `al-note`, `al-form`, `al-chips`, `al-table`, `al-sky-cards`.
- `src/styles/studio.css`: the parts tool pages need: `al-studio`, `al-studio-head`,
  `al-studio-grid`, `al-panel`, `al-canvas`, `al-label`, `al-kv`, `al-tabs`/`al-tab`,
  `al-badge` (`--accent`, `--ink`), `al-input`, `al-btn al-sm`, `al-num`.
- `src/styles/soft.css` (loaded last): the soft edition. Corner radius (`--al-r`, 4px, used everywhere), the navbar with its Sky/Studios
  menus and phone sheet, `al-window` (framed art inside the page), `al-glow--ember|aurora|blush` (painted glows),
  `al-section`, `al-doors`/`al-door` (link cards).
- `src/components/sky/Atmosphere.tsx`: the painted hero backdrop; dawn in light mode, aurora night in dark.
  Plates come from `scripts/atmosphere-art.py` → `public/atmosphere/`.
- `src/components/PaperPage.tsx`: `<PaperPage title intro sky="night"|"day">` for simple pages.

**Rules**
- Navigation: top links are Horoscope, Sky ▾, Studios ▾, Museum, Shop, Letters. New explore pages go
  into a menu group in `src/components/Navbar.tsx` with a one-line hint, not as another top link.
- The site is Next.js (App Router, static export to `out/`). Every route lives under `src/app/(paper)/` so it gets
  `PaperShell` (shared `Navbar` + `FooterSection`). A route file only imports its page from `src/views/` and sets
  `metadata = metaFor(path)` (titles and descriptions live in `src/lib/seo.ts`).
  Pages never render their own `<Navbar />` or footer. The only exceptions are the
  full-screen immersive skies (`/star-map`, `/star-universe`).
- Colours come from tokens only. In Tailwind use the token classes (`bg-background`,
  `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`) or the brand
  ones (`text-al-accent`, `text-al-gold`, `border-al-line`, `bg-al-card`; opacity
  modifiers like `bg-al-accent/10` work). Never hardcode hex (`bg-[#111A15]`) or raw
  palette classes (`bg-slate-900`, `text-amber-300`, `text-emerald-400`) for UI chrome.
  Both themes must keep working through the Navbar's theme toggle.
- One accent: dusk pink `--al-accent`, only on the primary action (and at most one
  highlighted value). Labels and small marks use `--al-gold` (dusty night blue).
  No yellow/amber/green/purple UI accents, no gradients on UI controls, no emoji badges.
  Personality comes from art: the atmosphere plates, skies and `al-glow` paintings (grainy, blurred,
  hand-made edges), which may use their own colours.
- Type: one sans family (`--font-ui`). Page titles are heavy (800, tight tracking,
  `clamp(2.2rem, 5vw, 3.4rem)`), sentence case, never ALL CAPS headlines and never
  thin/light weights. Hero titles are a promise in plain words, not the brand name. Small labels are tracked uppercase in `--al-gold`. Digits that
  must align use `al-num` / `font-code`.
- Shapes: ONE corner radius everywhere, `--al-r` (4px; the `--al-r-*` aliases and Tailwind `rounded-*` all resolve to it). Never ad-hoc radii, never pills. Only true circles (dots, avatars, switches) stay round, 1px `--al-line`
  borders, `--al-card` panels on the `--al-paper` page. Buttons, chips, tabs and badges use the same radius.
  Art sits in framed windows (`al-window`, sky bands, footer). Shadows only via `--al-lift`, on hover or
  floating menus; no heavy shadows, no glassy app chrome on content.
- Buttons: primary = `al-btn` (pink), secondary = `al-btn al-ghost` (outline),
  inline = `al-link`. On a sky image, `al-btn al-light`.
- Art is the exception: chart wheels, bodygraphs, posters and other downloadable
  artwork may keep their own artistic colours inside the SVG/canvas. The page around
  them follows the theme.
- Skies: night sky (`NightSky`) for "looking up" pages, hero and footer; day sky
  (`DaySky`) for message/people pages; dawn/dusk (`TwilightSky`) and `ShootingStars`
  as accents; shop/checkout/account stay plain paper. See `src/components/sky`.

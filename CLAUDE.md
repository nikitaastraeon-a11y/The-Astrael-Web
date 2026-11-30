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
- `src/components/PaperPage.tsx`: `<PaperPage title intro sky="night"|"day">` for simple pages.

**Rules**
- Every route goes inside `PaperLayout` in `src/App.tsx` (shared `Navbar` + `FooterSection`).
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
  No yellow/amber/green/purple UI accents, no gradients on UI, no emoji badges.
- Type: one sans family (`--font-ui`). Page titles are heavy (800, tight tracking,
  `clamp(2.2rem, 5vw, 3.4rem)`), sentence case, never ALL CAPS headlines and never
  thin/light weights. Small labels are tracked uppercase in `--al-gold`. Digits that
  must align use `al-num` / `font-code`.
- Shapes: square corners (`--radius: 0`), 1px `--al-line` borders, `--al-card` panels on
  the `--al-paper` page. The only rounded things are pill buttons (`al-btn`).
  No `rounded-xl`/`rounded-2xl` cards, no heavy shadows, no glassy app chrome.
- Buttons: primary = `al-btn` (pink pill), secondary = `al-btn al-ghost` (outline pill),
  inline = `al-link`. On a sky image, `al-btn al-light`.
- Art is the exception: chart wheels, bodygraphs, posters and other downloadable
  artwork may keep their own artistic colours inside the SVG/canvas. The page around
  them follows the theme.
- Skies: night sky (`NightSky`) for "looking up" pages, hero and footer; day sky
  (`DaySky`) for message/people pages; dawn/dusk (`TwilightSky`) and `ShootingStars`
  as accents; shop/checkout/account stay plain paper. See `src/components/sky`.

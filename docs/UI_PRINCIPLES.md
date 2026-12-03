# UI Principles

Last updated: 2026-07-30

Working rules for astraeon-ui, derived from the design-psychology handbook
(`~/Downloads/architecture-of-belief.md`). Typography lives in
[TYPOGRAPHY.md](TYPOGRAPHY.md); this file covers ground, clutter and motion.

## The strategic posture

**Fluent form, effortful substance.** The surface should be frictionless. The
*reasoning* should be visibly laborious. A sceptical visitor reads a smooth
surface plus exposed method as honesty, and a smooth surface plus vague claims
as a more sophisticated version of what they already distrust.

Practical consequence: polish the interface, keep the artefacts raw. Real
computed values, stated ayanamsha, visible JD, named house system. Never
decorate a claim we cannot support.

## Two registers, not one theme

Dark and light are **different registers**, not a colour inversion.

| | Dark mode | Light mode |
|---|---|---|
| Metaphor | The sky | The page |
| Ground | Warm near-black | Warm paper |
| Atmosphere | `CosmicScroll` canvas starfield + planets | Paper grain, light from above, weight below |
| Register | Observatory | Editorial / print |

**Never paint stars in light mode.** Light dots on a dark ground read as sky.
The same dots in the foreground colour on paper read as a grid of grey pepper,
which is what made light mode feel blunt. Use `--star` and `--star-opacity`
(0 in light mode), never `--foreground`, for anything star-like.

Light mode's atmosphere is three fixed background layers on `body` in
`index.css`: SVG-turbulence grain, a warm glow from top centre, and a faint
shade at the bottom edge. It adds luminosity and depth without adding a single
element to the page. Dark mode sets `background-image: none` because the canvas
already does that job.

## Clutter

The working budget is **four pieces of new information per viewport** (Cowan's
~4, not Miller's 7). Rules that follow:

- **One idea per viewport.** One statement, not two paragraphs saying the same
  thing at different sizes.
- **One primary action per viewport.** A quiet text link beside it is fine. Two
  buttons of equal weight means we have not decided.
- **Never print the same value twice on one page.** The corner `DataHUD` was
  removed from the homepage because it repeated all six values the hero's
  `SkyNowPanel` already showed. Duplicated readings undercut an instrument
  rather than reinforcing it.
- **Proof before asks.** Never stack requests. Testimonials come before the
  waitlist and newsletter sections, not after. Every visible ask reads as
  self-interest, and self-interest divides trust.
- Prefer letting the next section peek above the fold over adding a "scroll"
  cue. A real thing peeking is stronger scent than a label about scrolling.

## Motion

- Feedback under 100ms. Transitions 180 to 240ms, ease-out.
- **Continuous peripheral motion is the thing to police.** It competes with
  reading and cannot be ignored, because motion capture is involuntary. One
  slow orbit, not two counter-rotating ones. Prefer opacity over scale for
  ambient indicators, since size change is what the eye actually chases.
- No decorative scroll-triggered animation.
- `prefers-reduced-motion: reduce` is honoured globally in `index.css` for CSS
  animations and transitions. **framer-motion runs on JS transforms and is not
  covered by that rule** — use `useReducedMotion()` in the component, as
  `HeroSection` does for the orbit.

## Contrast

- Body text at least 7:1, not the 4.5:1 minimum.
- Small tracked caps (`.hud-label`, eyebrows) wash out on the light paper ground
  much faster than on the dark ground. They carry the computational-authority
  signal, so they need to survive both grounds. Check light mode specifically.

## Verifying a UI change

**Build with the local binary, not `npx vite build`.** `npx vite build` was
observed resolving to some other cached `vite@8.2.0` (rolldown-based) instead
of this project's actual `vite@5.4.19`, and failing with
`[UNRESOLVED_ENTRY] Cannot resolve entry module index.html` despite
`index.html` existing right there in the project root. `npx which vite`
still reported the correct local path, so the mismatch is somewhere in npx's
own resolution, not a real project problem. Use:

```bash
./node_modules/.bin/vite build
```

which built cleanly on the first try when `npx vite build` failed on the
same source tree.

Headless Chrome works for screenshots:

```bash
cd dist && python3 -m http.server 4173 &
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
  --disable-gpu --hide-scrollbars --window-size=1440,900 \
  --screenshot=out.png --virtual-time-budget=9000 http://localhost:4173/
```

Two gotchas that will waste your time:

1. **Theme comes from `localStorage` and defaults to dark.** To capture light
   mode, inject `<script>localStorage.setItem("theme","light")</script>` into
   `dist/index.html`, then rebuild afterwards to discard it.
2. **framer-motion entrance animations never settle under
   `--virtual-time-budget`.** Elements sit at `opacity: 0` and look missing when
   they are actually fine. Inject
   `<style>[style*="opacity: 0"]{opacity:1 !important}</style>` to force the
   settled state. Confirm with `--dump-dom` before believing anything is broken.
3. **The `--screenshot` CLI flag cannot capture a scrolled page.** Even
   `window.scrollTo()` from an injected `<script>` produces a blank capture —
   the flag appears to force the viewport back to the top (or capture before
   layout settles) regardless of what page JS does. No combination of delays or
   direct `scrollTop` writes fixed it. **Use Playwright instead** whenever you
   need to verify anything scroll-dependent (parallax, reveal-on-scroll,
   scroll-linked fades):

   ```bash
   npm install --no-save playwright-core   # already downloaded once via npx playwright install chromium
   ```

   ```js
   // shot.mjs — run from the project root so node_modules resolves
   import { chromium } from "playwright-core";
   const browser = await chromium.launch({ executablePath: /* see below */ });
   const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
   await page.addInitScript((t) => localStorage.setItem("theme", t), "dark");
   await page.goto("http://localhost:4173/", { waitUntil: "networkidle" });
   await page.waitForTimeout(1200);
   await page.evaluate((f) => {
     const max = document.documentElement.scrollHeight - window.innerHeight;
     window.scrollTo(0, max * f);
   }, 0.35);
   await page.waitForTimeout(2000); // let Lenis + any rAF-driven canvas ease in
   await page.screenshot({ path: "out.png" });
   ```

   The bundled browser binary lives at
   `~/Library/Caches/ms-playwright/chromium-<rev>/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`
   — find it with `find ~/Library/Caches/ms-playwright -iname "*.app" -maxdepth 3`
   rather than hardcoding a revision number. `playwright-core` (not the full
   `playwright` package) is enough; install with `--no-save` so it doesn't
   linger in `package.json`, and delete the script and any node_modules
   footprint when done.

   Real (non-headless) Chrome driven by `osascript`, and macOS `screencapture`,
   are dead ends in this environment — no Screen Recording permission is
   granted to the shell, so `screencapture` fails outright. Don't spend time
   on that path; go straight to Playwright.

## The hero is a centered single column

As of 2026-07-30 the homepage hero is one centered column: wordmark, one
tagline, one CTA, one live reading (`SkyStrip`). The old two-column layout
(wordmark+copy left, orbit rings + `SkyNowPanel` card right) and the
corner-pinned `DataHUD` are both retired — replaced by `SkyStrip`, one line
under the CTA showing sidereal time, Sun sign/degree, Moon illumination.
`DataHUD` and `SkyNowPanel` are left in place, unused, for a future page that
has no hero of its own.

**`CosmicScroll`'s dead zone changed shape.** Star/planet labels only need to
clear the hero's content box, but that box used to be the left half of the
viewport and is now a centered column, roughly x 0.28-0.72 and y 0.20-0.78.
Any coordinate in the `FEATURES` array must clear that box, not just avoid the
left side. This is what silently broke Rigel (was at 0.40, 0.46 — dead centre
of the new column) when the layout centered; check this band again if the
hero's content box ever changes shape.

## Smooth scroll (Lenis)

As of 2026-07-30 the whole site scrolls through
[Lenis](https://github.com/darkroomengineering/lenis), wired in
`src/lib/smoothScroll.ts` and mounted once via `<SmoothScroll />` in `src/app/providers.tsx`.
It interpolates the real window scroll position on a rAF loop instead of
jumping frame-to-frame with the wheel delta — the "floaty" feel of Apple/
Linear-style sites.

**This is not scroll-jacking.** Lenis's default wrapper is `window`, so it
still calls the real `window.scrollTo` every frame: native `scroll` events
keep firing, the scrollbar stays truthful, and `CosmicScroll`'s existing
`window.addEventListener('scroll', ...)` needed zero changes. It only smooths
the motion between input and position, never intercepts or blocks it.

- Respects `prefers-reduced-motion`, including a live `matchMedia` listener —
  Lenis is torn down if the OS setting changes mid-session, not just at load.
- Any anchor-jump (`href="#section"`) must go through `scrollToHash()` from
  `smoothScroll.ts`, not `el.scrollIntoView()` directly — a native smooth
  scroll fights Lenis's own rAF loop and stutters. `Navbar.tsx` already does
  this for hash links; do the same for any new one.

## The two-register starfield (CosmicScroll)

`CosmicScroll.tsx` draws the persistent star/planet field behind the whole
page. As of 2026-07-30 it fully supports both registers, not just dark:

- **Dark ("the sky")**: glowing filled dots, meteors. Planet colour alpha is
  deliberately far below full strength (`featAlpha` × 0.42, tuned down twice
  from an original 1.0) — this is a minimalism call: the stars carry the
  atmosphere, the planets are barely-there accents, not competing focal
  points. The field-star alpha ceiling was raised in the same pass (base
  0.27, was 0.16 originally) so the trade is deliberate: fainter planets,
  more present stars, not just "everything dimmer."
- **Light ("the star chart")**: filled dark-ink dots, not glowing ones — same
  logic as a real engraved plate, which uses solid ink rather than hollow
  outlines. An earlier version used hollow rings here; they read as too faint
  to register as "stars" at a glance, so this was switched to small filled
  dots in a dark warm-ink tone instead. Still much lower alpha than dark mode
  throughout — a bright dot on paper reads as a stain, not a star, so this
  stays dark and restrained rather than glowing. This mode used to just not
  render at all; see [[astraeon-ui-two-registers]].
- **The star-reveal floor was raised** (`reveal` base 0.4 → 0.58) so more of
  the field is already visible at rest in the hero, not just after scrolling
  into it — "prominent in the hero" specifically meant at-rest, not only
  once you scroll.

**No constellations.** An earlier version drew Orion and Cassiopeia as
connected line-art (a `CONSTELLATIONS` array, rigid per-group parallax so the
outline wouldn't warp). Removed 2026-07-30 at Nikita's request — the ambient
star field plus the planets was the effect that was wanted; the constellation
line-art was clutter on top of it, not an enhancement. If this comes back,
the git-free history of that implementation is only in this doc and in
memory (`astraeon-ui-smooth-scroll-starfield.md`), not recoverable from the
repo itself — there's no git here.

**Planet colours were deliberately unified.** They used to be six fully
saturated, unrelated hues (a pink Jupiter, teal Uranus, blue Neptune...), which
read as clutter rather than a set. Now it's two families: a warm gold/amber
range for most bodies (`FEATURES[].colorDark` / `colorLight`), Mars kept as the
one iconic warm red, and the ice giants pulled to a barely-tinted cool grey
rather than a saturated teal/blue. Each `Feature` carries **both** a
`colorDark` and `colorLight` value (bare `"H S% L%"`, no `hsl()` wrapper — fed
through the `withAlpha()` helper) so the same restraint applies in both
registers instead of just picking one arbitrary colour per mode.

If you add a new planet, clear the hero's dead zone (x 0.28-0.72, y 0.20-0.78)
the same way the others do, and give it both a `colorDark` and a `colorLight`
from the start.

### Hover cards (2026-07-30)

Hovering a named star or planet shows its astrological `quality` (a short
phrase — Mars: "Drive. Courage. Desire.") in a small animated card, on
hover-capable pointers only (`(hover: hover) and (pointer: fine)` — this is
checked once and skipped entirely on touch, so it can never become a
tap-and-stick tooltip on mobile).

**Position is read from the canvas, never recomputed independently.**
`positionsRef` is updated every rAF frame with each feature's current
`{px, py, r, alpha}` — the exact numbers the canvas just drew with — and
`onMouseMove` hit-tests the cursor against those. This is what keeps hover
detection from ever drifting out of sync with what's actually on screen,
including as features fade out with scroll (anything below `alpha 0.15`
stops matching, and the whole map is cleared once the region has fully faded).
Hit radius is the drawn radius plus `HIT_PADDING` (14px) — the drawn dots are
2-4px, far too small to target precisely on their own.

**The one real bug this shipped with, and the fix:** the first version
positioned the tooltip with a manual `style={{ transform: 'translate3d(...)' }}`
while also using Framer Motion's `animate={{ y, scale }}` on the same
element — Framer Motion owns the `transform` CSS property to drive that
animation, and silently overwrote the manual transform, so every tooltip
rendered at `(0, 0)` regardless of which planet was hovered. Confirmed via
Playwright screenshot (see below) before it was traced to the actual cause.
**Fix:** position with `left`/`top` in `style` (plain CSS, not a transform),
and pass any *static* offset through `style.x`/`style.y` — Framer Motion
recognizes those specifically and composes them with its own animated
transform instead of clobbering. Don't reach for a manual `transform` string
on a `motion.div` that also animates x/y/scale/rotate.

**Edge avoidance**: the card flips below the dot instead of above when the
dot sits within 90px of the top (otherwise it collides with the fixed
navbar — Mars and Jupiter are both close enough to trigger this), and flips
to the left of the dot instead of the right when the dot sits within 200px
of the right edge (Venus). Both were caught by literally screenshotting
Mars, Jupiter, and Venus with Playwright, not assumed from reading the code.

## Known, not fixed

- `ScrambleText` still animates the wordmark on load. It is a distinctive brand
  moment but it does delay the single most important word on the page.

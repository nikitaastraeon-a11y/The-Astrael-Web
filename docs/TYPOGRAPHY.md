# Typography

Last updated: 2026-07-29

## The rule

The site UI uses **one family, bold, upright, tightly tracked.** Apple/NASA
signage logic: the type does not decorate, it states the thing. No serif for
flavour, no italics, no second "elegant" face. Hierarchy comes from **size and
weight only**.

## The stack

```
'SF Pro Display', 'SF Pro Text', -apple-system, BlinkMacSystemFont,
'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif
```

On Macs, iPhones and iPads this resolves to **real SF Pro**, the exact face in
Apple's own marketing. Everywhere else it falls to **Inter**, which is the
closest metric match, loaded 400 through 900 from Google Fonts.

Everything is driven by one variable in [`src/index.css`](../src/index.css):

```css
--font-ui: 'SF Pro Display', ... ;
```

Change that one line and the whole site follows.

## Tokens

| Utility          | Resolves to | Use for |
|------------------|-------------|---------|
| `font-display`   | `--font-ui` at weight 700, tracking -0.022em | Headlines |
| `font-body`      | `--font-ui` | Paragraphs |
| `font-mono`      | `--font-ui` | Small tracked uppercase labels, nav, eyebrows |
| `font-sans`      | `--font-ui` | Same thing |
| `font-serif`     | `--font-ui` | Kept only so old markup does not break |
| `font-tech`      | `--font-ui` | Kept only so old markup does not break |
| `font-code`      | Space Mono  | **The only real monospace.** Digits, degrees, coordinates, code that must align in a column |

`font-mono` no longer means monospace. It reads as tracked caps in the UI face,
which is the look in Apple's own nav. If you need characters to line up in a
grid, use `font-code`.

## Headings

Base styles in `index.css` handle this, so you rarely set it by hand:

- All `h1`–`h6`: weight **700**, letter-spacing **-0.022em**
- `h1`: -0.032em, `h2`: -0.028em

Bigger type sets tighter. That optical-size shift is most of what makes an
Apple headline look engineered rather than typed.

## No italics

- Global: `em, i, blockquote, cite, address, dfn, var` are forced to
  `font-style: normal`.
- All Tailwind `italic` classes were removed from the site UI.
- Where an italic was carrying **emphasis**, it became `font-semibold
  text-foreground`. Emphasis is weight now, not slant.
- Where an italic was purely **decorative** (pull quotes, captions), it was just
  dropped.

The rule is scoped to HTML elements on purpose, so it cannot leak into SVG.

## What this does NOT touch

**The poster artwork is a different design system and was deliberately left
alone.** The printed/sold posters still use Cormorant Garamond, real italics and
their own per-theme fonts:

- `components/birthsky/` (SkyPoster, FamilyPoster)
- `components/synastry/` (SynastryPoster, AtlasPoster)
- `components/zodiacposter/`, `components/ourstory/`,
  `components/firstsky/`, `components/moonposter/`
- the theme files in `src/lib/*/themes.ts`
- `components/newsletter/NewsletterPreview.tsx` (email template, own inline styles)

Those set fonts as SVG presentation attributes, not through the Tailwind tokens,
so they are insulated from `--font-ui`. Cormorant, Space Mono, Space Grotesk and
Great Vibes are still imported in `index.css` for exactly that reason. **Do not
delete those imports.** If you ever want the posters converted too, that is a
separate and much more invasive job, since the engraved serif look is doing real
work on a product people pay for.

## Adding new UI

1. Do not import a new font.
2. Do not use `italic`.
3. Headline? `font-display` plus a size. It is already bold and tracked.
4. Label or nav item? `font-mono text-[13px] tracking-[0.1em] uppercase`.
5. Numbers in a column? `font-code`.

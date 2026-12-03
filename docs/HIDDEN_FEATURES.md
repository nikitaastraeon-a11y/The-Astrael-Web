# Hidden Features (navbar)

Last updated: 2026-07-29

Astraeon has a lot more built than we currently want to show. To keep the public
navbar simple, most of the studio and tool pages are commented out in
[`src/components/Navbar.tsx`](../src/components/Navbar.tsx).

**Nothing was deleted.** Every route below still exists in
the route folder under [`src/app/`](../src/app) and still works if you type the URL directly.
The pages are simply not advertised in the navigation yet.

---

## Still visible in the navbar

| Label      | Target             | What it is |
|------------|--------------------|------------|
| About      | `/#about`          | Homepage about section |
| Kundli     | `/vedic-chart`     | The core Vedic birth chart / kundli tool |
| Shop       | `/shop`            | Product listings |
| About Me   | `/about`           | Nikita's personal page |
| Newsletter | `/#newsletter`     | Homepage newsletter signup |

---

## Hidden from the navbar

### Homepage sections

| Label    | Target        | What it is |
|----------|---------------|------------|
| Signs    | `/#signs`     | Zodiac sign grid on the homepage. The section itself still renders on `/`, only the nav shortcut is gone. Individual sign pages at `/zodiac/:id` are unaffected. |
| Services | `/#services`  | Services section on the homepage. Same deal, section still renders, nav shortcut removed. |

### Daily / sky tools

| Label     | Route            | What it is |
|-----------|------------------|------------|
| Today     | `/today`         | Today's sky, daily transit readout |
| Transits  | `/transits`      | Personal transit tracker against your natal chart |
| Sky Now   | `/sky-now`       | Live current sky view |
| Moon      | `/moon-calendar` | Moon phase calendar |

### Astrocartography

| Label      | Route               | What it is |
|------------|---------------------|------------|
| ACG Map    | `/astrocartography` | The relocation / astrocartography map engine |
| ACG Poster | `/astro-poster`     | Customizable astrocartography wall-art poster builder (A1 to A4, 300 DPI PNG/PDF) |

### Poster studios

| Label           | Route            | What it is |
|-----------------|------------------|------------|
| Star Map        | `/star-universe` | Star universe / star map explorer |
| Birth Sky       | `/birth-sky`     | Birth sky star map poster builder (6 aesthetics, 3 frames) |
| Family Sky      | `/family-sky`    | Multi-person family version of the birth sky poster |
| Synastry        | `/synastry`      | Compatibility poster: bi-wheel + star atlas modes, computed scores |
| Our Story       | `/our-story`     | Relationship timeline anniversary poster |
| First Sky       | `/first-sky`     | Newborn keepsake sky poster |
| Zodiac Portrait | `/zodiac-poster` | Split day/night natal wheel portrait poster |
| Moon Poster     | `/moon-phase`    | Moon phase poster |

---

## Why hide them

The poster studios and sky tools are built but not all of them are priced,
tested with real buyers, or ready for traffic. Showing sixteen links makes the
nav unusable and makes the product look unfocused. Kundli is the one thing we
want people to land on for now, so everything else waits until it has a proper
place (shop entry, landing page, or launch).

## How to bring one back

1. Open [`src/components/Navbar.tsx`](../src/components/Navbar.tsx).
2. Find the `links` array and uncomment the line for that page.
3. Delete its row from the "Hidden from the navbar" table above and add it to
   "Still visible".

If a page is meant to stay gone permanently, remove its `<Route>` from
its folder under `src/app/` and the page file too, otherwise leave both alone.

## Not affected by this change

- Direct URLs still work for every hidden page.
- Any links to these pages from the homepage, footer, `/shop`, or elsewhere in
  the app were **not** touched. Only the navbar was changed. If you want a page
  fully out of sight, grep for its route and check those other entry points.
- `astraeon-mini` (the Next.js app in `Startup/code/astraeon-mini`) has its own
  separate header with its own short link list. It was not changed here.

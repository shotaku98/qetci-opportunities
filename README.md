# QETCI Opportunities

A landing site for the **Quantum Education, Training & Career Initiative** (qetci.org) — three pages aggregating quantum jobs, events, and resources for the Indian quantum ecosystem.

> **Status:** v0 prototype. Local development only. No tracking, no auth, no applicant flow — pure curation and link-out.

## Pages

| Route | Purpose | Data |
|---|---|---|
| `/` | **Jobs** — research / postdoc / PhD / industry / internship postings | `data/jobs.xlsx` |
| `/events` | **Events** — conferences, courses, certifications, workshops. Optional collapsible calendar view. | `data/events.xlsx` |
| `/resources` | **Students & Universities** — labs, clubs, societies, online resources, open projects. Includes a Leaflet map of pinned locations. | `data/resources.xlsx` |

Each row is click-to-expand. Filter chips at the top of each list are derived dynamically from the spreadsheet's category column — type a new value in the sheet and a new chip appears.

## Background

A single full-viewport canvas hosts a 360-particle field that **morphs between three layouts** on route change. Same particles, different formations:

- **`/`** → stippled-dot dunes in three Indian-flag-colored bands (saffron, white, green)
- **`/events`** → free-floating cloud + entanglement web (links between nearby particles)
- **`/resources`** → hex-staggered lattice + dimmer entanglement links

Particles tween between layouts over 1.4s with cosine ease-in-out. Mild mouse-reactive repulsion when idle; respects `prefers-reduced-motion`.

## Stack

- **Next.js 16** (App Router, Turbopack)
- **TypeScript** + **Tailwind CSS**
- **xlsx (SheetJS)** — server reads the spreadsheets at request time, so QETCI can replace the file without redeploying
- **Leaflet** + CartoDB Dark tiles — for the resources map (no API key required)
- **date-fns** — for the events calendar

## Running locally

```bash
npm install
npm run dev
# → http://localhost:3000
```

## Data — how QETCI maintains it

Each page is backed by an `.xlsx` file in `data/`. The recommended workflow:

1. QETCI maintains a Google Sheet for each domain (jobs / events / resources).
2. When ready to publish: **File → Download → Microsoft Excel (.xlsx)**.
3. Replace the corresponding file in `data/` and redeploy (or refresh — the route is `force-dynamic`).

### `data/jobs.xlsx` — sheet: `Jobs`

| col | type | notes |
|---|---|---|
| `id` | string | unique, kebab-case |
| `title` | string | role title |
| `org` | string | university / company |
| `location` | string | city, country / "Remote" |
| `track` | string | filter chip — Research / Industry / PhD / Postdoc / Internship / *anything you type* |
| `blurb` | string | 1-2 sentence QETCI context |
| `deadline` | ISO date | optional; blank = "Rolling" |
| `url` | string | source posting URL |
| `posted_at` | ISO date | when QETCI added it |
| `logo_url` | string | optional. Google Drive share link, hosted image URL, or blank. |

### `data/events.xlsx` — sheet: `Events`

| col | type | notes |
|---|---|---|
| `id` | string | unique, kebab-case |
| `title` | string | event name |
| `host` | string | organizer |
| `location` | string | city / "Online" |
| `type` | string | Conference / Course / Certification / Student Workshop / Industry Workshop / Skill Development / *custom* |
| `format` | string | In-person / Virtual / Hybrid |
| `starts_at` | ISO date | optional |
| `ends_at` | ISO date | optional |
| `blurb` | string | description |
| `url` | string | event page |
| `logo_url` | string | optional |

### `data/resources.xlsx` — sheet: `Resources`

| col | type | notes |
|---|---|---|
| `id` | string | unique, kebab-case |
| `title` | string | resource name |
| `org` | string | hosting org |
| `category` | string | Lab / Student Club / Society / Resource / Open Project / *custom* |
| `location` | string | city / "Online" |
| `lat` | number | optional. With `lng`, places a pin on the map. |
| `lng` | number | optional |
| `blurb` | string | description |
| `url` | string | link out |
| `logo_url` | string | optional |

### Logos — three options

For each row you can fill `logo_url` with:

1. **Google Drive share link** (e.g. `https://drive.google.com/file/d/.../view?usp=sharing`) — auto-converted to a direct content URL. **The Drive file must be shared as "Anyone with the link can view."**
2. **Any public image URL** — used as-is.
3. **Blank** — falls back to Google's favicon service derived from the row's `url`. If even that fails at runtime, a 2-letter org monogram is rendered.

## Brand

- Colors:
  - Blue `#4F75B8`
  - Orange `#D5643C`
  - Green `#82B753`
  - Purple `#1D1055` (brand accent only — header strip + ambient hero glow)
  - Surface `#0B1024` (deep navy slate)
- Background-particle palette: Indian flag triad — `#FF9933` / `#FFFFFF` / `#138808`
- Font: **Nirmala UI** (via system stack) → Inter → system-ui fallback
- Logos in `public/brand/`

## Project layout

```
data/                    Sheet sources (drop-in xlsx)
  jobs.xlsx
  events.xlsx
  resources.xlsx
public/brand/            Logo and brand assets
scripts/
  seed-jobs.mjs          Regenerate dummy jobs.xlsx
  seed-events.mjs        Regenerate dummy events.xlsx
  seed-resources.mjs     Regenerate dummy resources.xlsx
src/
  app/
    layout.tsx           Mounts BackgroundLayer once for the whole app
    page.tsx             Jobs page
    events/page.tsx      Events page
    resources/page.tsx   Resources page
    api/jobs/route.ts    JSON endpoint (jobs only — for future programmatic use)
  components/
    BackgroundLayer.tsx  Fixed full-viewport canvas wrapper
    MorphField.tsx       Single-canvas particle field with 3 morph layouts
    Header.tsx           Slim sticky header + page nav
    Hero.tsx             Per-page hero block (transparent over the canvas)
    Footer.tsx
    ItemRow.tsx          Generic expandable row used by all three lists
    FilterBar.tsx        Shared filter-chip bar
    JobsList.tsx
    EventsList.tsx
    EventsCalendar.tsx   Collapsible monthly calendar with day-click filtering
    ResourceMap.tsx      Leaflet map (dark tiles, color-coded markers)
    ResourcesList.tsx
  lib/
    sheet.ts             Generic xlsx loader + Drive URL conversion + favicon fallback
    jobs.ts events.ts resources.ts
```

## Regenerating dummy data

```bash
node scripts/seed-jobs.mjs
node scripts/seed-events.mjs
node scripts/seed-resources.mjs
```

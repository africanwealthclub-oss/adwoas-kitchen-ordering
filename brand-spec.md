# Adwoa's Kitchen — Brand Identity

> Sample/demo restaurant, Osu, Accra. Not a real business.
> This spec is the single source of truth for the brand. The code that
> implements it: `components/Logo.tsx` (logo) and `app/globals.css`
> (token system). Built on the modernization (white base, token system,
> real Pexels photos, order modal, admin KPIs) — it extends those tokens,
> it does not replace them.

## Design read

- **Artifact:** restaurant online-ordering demo (public menu, admin board, customer tracking)
- **Audience:** Accra food lovers ordering lunch and dinner for themselves, family and friends
- **Visual language:** warm humanist — home-style Ghanaian kitchen, appetising, joyful
- **Feeling:** a generous neighbour's kitchen, not a chain and not a startup dashboard

## 1. Logo

**File:** `components/Logo.tsx` — inline SVG, no binary assets, no font files.
It is the recognition anchor: every surface shows the mark, never a coloured
rectangle or a CSS shape.

### The mark — a steaming bowl

- A rounded-square tile (13px corner radius on a 48px tile)
- **"AK"** set in Fraunces 800, cream, centred on the tile
- A **gold bowl arc** under the letters and **two gold steam curls** above them
- The steam + bowl arc are what make it a kitchen, not just initials

### Variants

| Variant | Tile | Letters | Steam / arc | Use on |
|---|---|---|---|---|
| **Light** (`variant="light"`, default) | Terracotta `#E96832` | Cream `#FFF8EF` | Gold `#D9A441` | Light surfaces: site header, admin, customer, order modal |
| **Dark** (`variant="dark"`) | Deep Green `#234E3A` | Cream `#FFF8EF` | Gold `#D9A441` | Dark surfaces: the deep-green brand footer band |

### Wordmark / lockup

`LogoLockup` = mark + short wordmark **"Adwoa's"** (Fraunces 700, 20px) with
the small-caps line **"OSU · ACCRA"** (Inter 600, 11px, 0.14em tracking)
underneath. The header shows the logo mark + this short wordmark only —
**never the full business name spelled out as header text.**

### Where it appears

- Public site header (`app/page.tsx`) — `LogoLockup`, light
- Order modal — checkout head and confirmation (`LogoMark`, light)
- Admin login + orders board (`app/admin/page.tsx`) — `LogoMark`, light
- Customer "My orders" (`app/customer/page.tsx`) — `LogoMark`, light
- Brand footer band — `LogoLockup`, **dark** variant on deep green

### Usage rules

- Do not recolour the tile, letters or steam — use the two variants as given.
- Do not stretch, rotate or add a drop shadow to the mark; the tile already
  carries the shadow scale (`--shadow-rest`).
- Do not set the mark smaller than 32px (steam and bowl arc stop reading).
- Do not put the light (terracotta) tile on a terracotta or orange background;
  use the dark variant on dark surfaces instead.
- Do not replace the mark with the wordmark alone, and do not spell out
  "Adwoa's Kitchen" as a text heading in the header.

## 2. Colour — full token system

All tokens live in `:root` in `app/globals.css`. Four primitives come from
the Figma AK/… design system and are never replaced:

| Role | Token | Hex |
|---|---|---|
| Cream (tint) | `--cream` / `--cream-100` | `#FFF8EF` |
| Terracotta (primary) | `--terracotta` / `--accent` | `#E96832` |
| Deep Green (secondary) | `--deep-green` / `--green` | `#234E3A` |
| Gold (accent) | `--gold` | `#D9A441` |

### Primary — terracotta

| Token | Hex | Use |
|---|---|---|
| `--terracotta` / `--accent` | `#E96832` | Decorative / large elements only — never small text or buttons (fails AA on white) |
| `--accent-strong` | `#C2481A` | Buttons and text accents — white on this passes AA |
| `--accent-dark` / `--terracotta-dark` | `#A83E15` | Button hover, deep accents |
| `--terracotta-deep` | `#7A2E14` | Darkest terracotta, chart gradient end |
| `--accent-soft` | `#FFF1E8` | Soft terracotta tint backgrounds |

### Secondary — deep green

| Token | Hex | Use |
|---|---|---|
| `--deep-green` / `--green` | `#234E3A` | Secondary surfaces, brand footer, focus rings, accent KPI card |
| `--green-dark` | `#16382A` | Dark logo tile, darkest green |
| `--green-deep` | `#0F2A20` | Deepest green, reserved for future dark surfaces |
| `--green-soft` | `#E7EFEA` | Soft green tint backgrounds |

### Accent — gold

| Token | Hex | Use |
|---|---|---|
| `--gold` | `#D9A441` | Steam, bowl arc, highlights — never body text on white |
| `--gold-dark` | `#B8892F` | Gold text on cream when gold must be read as text |
| `--gold-soft` | `#FBF3DF` | Soft gold tint backgrounds |

### Cream tints

| Token | Hex | Use |
|---|---|---|
| `--cream-100` | `#FFF8EF` | Logo letters, warm tint |
| `--cream-200` | `#FDF1E0` | Warmer tint |
| `--cream-300` | `#F9E6CE` | Deepest cream tint |

### Neutrals (warm browns derived from `--ink`, no new hues)

| Token | Hex | Use |
|---|---|---|
| `--neutral-50` | `#FFFDF9` | Page surface tint (`--surface`) |
| `--neutral-100` | `#F7F1E9` | Subtle tint |
| `--neutral-200` / `--line` | `#EFE6DA` | Borders, dividers |
| `--neutral-300` | `#D8C9B8` | Disabled buttons |
| `--neutral-400` | `#A89A8A` | Placeholder-adjacent greys |
| `--neutral-500` / `--muted` | `#6F6257` | Secondary text |
| `--neutral-600` | `#4A3F34` | Strong secondary text |
| `--neutral-700` | `#2E241B` | — |
| `--neutral-800` / `--ink` | `#241A12` | Primary text, dark buttons |
| `--neutral-900` | `#17100A` | Near-black, sample banner |

### Surfaces

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#FFFFFF` | White base |
| `--surface` | `#FFFDF9` | Warm page surface |
| `--card` | `#FFFFFF` | Cards |
| `--danger` / `--danger-soft` | `#B3261E` / `#FDECEA` | Errors only |

### Brand stripe

Terracotta → gold → deep green gradient (`linear-gradient(90deg, #E96832,
#D9A441 50%, #234E3A)`), 4px tall — `.brand-stripe` above the footer,
`.modal-stripe` at the top of the order modal panels. It is the brand's
divider; use it sparingly, never as a page background.

## 3. Typography

| Role | Font | Notes |
|---|---|---|
| Display / headings | **Fraunces** 600–800 (`--font-display`) | Serif with appetite — headings, prices, logo, footer tagline |
| Body / UI | **Inter** 400–800 (`--font-body`) | Everything else |
| Fallbacks | Fraunces → Georgia → Times New Roman; Inter → system sans | — |

- Loaded via CSS `@import` in `app/globals.css` — never `next/font/google`,
  never binary font files.
- Headings: Fraunces, line-height 1.15, `text-wrap: pretty`.
- Body: Inter 16px, line-height 1.55.
- Never use Fraunces for long body copy; never use Inter for the logo or
  the hero headline.

## 4. Radius, shadow, spacing

- **Radius:** `--radius-xs` 6px, `--radius-sm` 10px, `--radius-md` 16px,
  `--radius-lg` 20px, `--radius-xl` 24px, `--radius-pill` 999px.
  Nested rule: inner radius = outer radius − padding.
- **Shadow:** `--shadow-soft`, `--shadow-rest`, `--shadow-raised`,
  `--shadow-pop`, `--shadow-overlay` — all warm brown (`rgba(36, 26, 18, …)`),
  never cold grey or coloured.
- **Spacing:** 4px base — `--space-1` 4px through `--space-12` 48px.
- **Motion:** CSS + Tailwind animation tokens only (spring modal, staggered
  dish grid, card hover lift, reduced-motion kill-switch). No framer-motion,
  no gsap.

## 5. Brand voice

**Tone (one line):** warm, friendly and generous — a neighbour who cooks
too much on purpose and is delighted you came hungry.

**Words it uses:** fresh, home-style, cooked to order, made for sharing,
generous, plenty, hot, smoky, "see what's cooking", "order this again".

**Words it never uses:** stiff/formal language ("kindly note", "dear valued
customer", "please be advised"), diet-guilt language ("guilt-free",
"skinny", "cheat day", "low-cal"), corporate jargon ("leverage",
"seamless", "solution").

**In the interface:** headings and buttons speak like the kitchen, not the
office — "Fresh from our kitchen, made for sharing.", "See what's cooking",
"Add to my order", "Place my order", "It's cooking — thank you!",
"Order this again", "Cooked fresh in Osu, made for sharing."

## 6. Photography

Real Pexels food photos only — all 20 dishes and the hero already carry
verified Pexels URLs in `lib/data.ts` and `app/page.tsx`. Any new photo
must be a Pexels URL verified to return 200 with `curl HEAD` before use.
Never use CSS gradients, illustrations or AI imagery as a substitute for a
dish photo (the `gradient` field in `lib/data.ts` is a fallback tile only).

## 7. What this brand is not

- Not the other demos: no cool blues, no fintech minimalism, no purple
  gradients, no Inter-as-display.
- Not a generic AI template: the steaming-bowl "AK" mark, the terracotta /
  deep-green / gold palette, Fraunces headlines and the warm voice are what
  make Adwoa's recognisable at a glance.
- Prices and dishes are fixed demo data: the 20 dish GH₵ prices and
  descriptions in `lib/data.ts` are never changed by a branding step;
  delivery is GH₵10; order IDs start at AK-1004 and are never reused.

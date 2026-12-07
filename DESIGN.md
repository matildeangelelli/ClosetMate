# ClosetMate design

ClosetMate should feel like a quiet fashion store: warm paper, black text, pastel photo tiles, and a floating white pill for navigation. Every color lives in `app/globals.css`. Components use the Tailwind names mapped there (`bg-paper`, `text-ink`, `bg-sand`).

## Color

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#FAF8F5` | App background |
| `--stage` | `#FAF8F5` | Page background |
| `--card` | `#FFFFFF` | Cards, nav, sheets, text on black buttons |
| `--line` | `#F0ECE6` | Card borders, unselected chip borders |
| `--ink` | `#171717` | Text and main buttons |
| `--muted` | `#6B6760` | Secondary copy |
| `--idle` | `#6B6760` | Inactive nav icons |
| `--chip` | `#F0ECE6` | Unselected chip borders, sheet handle |
| `--sand` | `#EDE4D3` | Photo tile |
| `--sky` | `#D9E3EE` | Photo tile |
| `--sage` | `#DCE5D3` | Photo tile |
| `--blush` | `#F2DDD6` | Photo tile and retry notice |
| `--lilac` | `#E4DEF0` | Photo tile |
| `--warn` | `#8C3A2F` | Form and request errors |

Photo tiles rotate sand, sky, sage, blush, lilac. Clothing photos use `object-contain` and sit centered on a tile of the same height.

## Type

- Headings: Bricolage Grotesque, weights 600 and 700, tracking `-0.02em`.
- Page titles: 34px, weight 600.
- Card titles: 16–24px.
- Body: Inter 400/500/600. Secondary copy uses `--muted`.

## Space and shape

- Column: max width 430px, centered, 20px side padding.
- Cards: 24px radius and a 1px `--line` border.
- Buttons and filter chips: full pills. A selected chip is `--ink` with `--card` text.
- Gaps: 16px.
- Touch targets stay at least 44px. Press scales to 0.98.

## Navigation

A white pill floats above the bottom edge, centered, with a soft shadow (`shadow-float`). Five items: Closet, Outfits, a round black add button, Shop, Saved. The active label is `--ink`. The others are `--idle`.

## Motion

Screens fade and rise 16px over 0.45s. Cards do the same, staggered by about 60ms. Sheets slide up. The AI uses a shimmer on the pastel tiles, not a plain loading label. Easing is `[0.22, 1, 0.36, 1]`. No bounce, no spin, no decorative motion.

## Empty states

An empty screen has one icon, one short line, and a button. The closet also keeps “Load demo closet” and the link to rate an outfit.

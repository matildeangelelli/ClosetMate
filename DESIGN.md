# ClosetMate design

ClosetMate should feel like a premium editorial fashion app: warm paper, Fraunces headlines, cut-out garments on pastel tiles, and a floating white pill for navigation. Every color, type size, button, chip, and photo treatment lives in `app/globals.css`.

## Color

| Token | Value | Use |
| --- | --- | --- |
| `--paper` / `--stage` | `#FAF8F5` | Page background |
| `--card` | `#FFFFFF` | Navigation pill, sheets, text on black buttons |
| `--chip` / `--line` | `#F0ECE6` | Unselected chips and the search field |
| `--ink` | `#171717` | Text, primary buttons, selected chips |
| `--muted` / `--idle` | `#6B6760` | Labels, secondary copy, inactive nav |
| `--sand` | `#EDE4D3` | Product tile |
| `--sky` | `#D9E3EE` | Product tile |
| `--sage` | `#DCE5D3` | Product tile |
| `--blush` | `#F2DDD6` | Product tile and retry notice |
| `--lilac` | `#E4DEF0` | Product tile |
| `--warn` | `#8C3A2F` | Form and request errors |

Product shots rotate sand, sky, sage, blush, and lilac. A garment is a cut-out, centered, `object-contain`, with generous padding and a soft drop shadow. Uploads and the demo closet remove the photo background in the browser. If that fails, the original photo stays.

An outfit is one large pastel card. The top sits upper-left, the bottom lower-right, shoes along the bottom, and an accessory overlaps a corner.

## Type

Fraunces for headings. Outfit for everything else. Four sizes, and the same size means the same thing on every page.

| Class | Size | Use |
| --- | --- | --- |
| `.display-title` | Fraunces 44px, weight 500, tracking `-0.03em`, line-height 1 | Page titles. The last word is italic. |
| `.outfit-title` | Fraunces 28px, weight 500 | Outfit names and empty-state lines |
| `.body-copy` | Outfit 15px, line-height 1.5 | Paragraphs. Outfit reasons are italic Fraunces at this size. |
| `.item-name` | Outfit 14px, weight 500 | Piece names |
| `.kicker` | Outfit 11px, tracking `0.14em`, uppercase, `#6B6760` | Occasion, weather, complete the look |
| Nav labels | Outfit 10px | Bottom navigation only |

## Space

- Side padding is 20px. The spacing grid is 8px. Sections sit 32px apart.
- Closet: two columns, 12px gap. Name and category sit under the tile, with no card outline.
- Prefer whitespace and pastel tiles over borders.

## Controls

- Primary button: `#171717`, white text, 52px tall, full pill, Outfit 15px weight 500.
- Secondary button: transparent, 1px `#171717` border, same height and pill.
- Chips: a 36px pill. Selected is black. Unselected is `#F0ECE6` with no border. The tap area is at least 44px.
- Store links are small outline pills.
- Bottom nav: a white pill with a soft shadow. Labels are 10px. The active item is black with a small dot under the icon. The add button is black and sits slightly above the pill.
- Icons are Lucide, 22px, stroke 1.5.

## Motion

Page titles fade and lift a little as they leave the screen. Cards reveal with a short rise. Loading uses a shimmer in the shape of the real content: square tiles in the closet, one large card for a look. Empty states are one Fraunces line and a button. Easing is `[0.22, 1, 0.36, 1]`.

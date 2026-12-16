# 道續 · DAOXU

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fshaoyanji%2Fdaoxu)

Source: <https://github.com/shaoyanji/daoxu> · Live: <https://daoxu-gold.vercel.app> · Every push to `main` builds and deploys on Vercel.

A second volume of the Dao De Jing — twenty-four chapters, 82 to 105, written in
2026 and drawn in the browser.

The eighty-one chapters end with a sentence that has no answer. This volume does
not try to close the book. It continues in the same cadence and the same
preoccupations — water, the valley, the uncut wood, the empty vessel, the sage
who does not press himself forward — and arranges the chapters in three books:

| Book | Chinese | Title | Chapters | What it is about |
|------|---------|-------|----------|------------------|
| 上卷 | 處 | The Place | 82–89 | where the sage stands: Low, Of No Use, The Gap, The Guest, The Last, The Still, The Late, The Shadow |
| 中卷 | 行 | The Course | 90–97 | how the sage moves among things: Tools, The Blade, The Net, Tidings, Names, The Oath, The Debt, The Neighbour |
| 下卷 | 歸 | The Return | 98–105 | what the sage comes back to: The Seed, Winter, Fire, The Mountain, The Mirror, The Dust, The Giver, The Dark |

Every chapter is a full viewport: a canvas scene, a four-character vermilion
seal, the verse, and a title in English and Chinese.

## Stack

- **[Elysia](https://elysiajs.com)** — the whole server: SSR of the page from
  `src/page.ts`, the JSON API, and the three assets (`/style.css`, `/app.js`,
  `/og.jpg`). Deployed zero-config on Vercel: `src/index.ts` default-exports the
  Elysia app, no `listen()`.
- **No frontend framework, no build step.** `public/app.js` is plain ES modules
  with nine Canvas 2D scene families, one `requestAnimationFrame` loop driven by
  IntersectionObserver, an optional Web Audio drone (off by default), a contents
  overlay, and a rail of ticks grouped by book.
  - *water* (82, 90) — a river of streamlines; 90 adds the mill wheel it does not
    know about.
  - *tree* (83, 98) — a recursive, wind-swayed tree with roots and buds.
  - *mirror* (84, 102) — a framed moon-and-ridge plate repeated into itself;
    84 opens the gap.
  - *dust* (85, 88, 103) — drifting motes, or dust falling slowly (88).
  - *streaks* (86, 93) — vermilion streaks overtaking a slow amber harvest.
  - *pond* (87, 104) — breathing rings, ripples on click.
  - *glyph* (89, 91, 92, 94, 95, 96, 97, 105) — the chapter's own character built
    from ~4,000 particles that scatter under the cursor.
  - *ridge* (99, 101) — layered mountains under a moon; 99 adds frost and snow.
  - *embers* (100) — a hearth glow with rising sparks.
- **Fonts**: Cormorant Garamond for the verse, Noto Serif SC for the chapter
  numerals, Ma Shan Zheng for the brush glyphs and seals (Google Fonts).
- `scripts/embed.mjs` inlines `public/style.css`, `public/app.js` and
  `public/og.jpg` into `src/embedded.ts`, so the Vercel function carries its own
  assets.

## API

| route | what |
|---|---|
| `GET /` | the page (server-rendered) |
| `GET /api` | index of endpoints |
| `GET /api/books` | the three books with chapter ranges |
| `GET /api/chapters` | book + all twenty-four chapters as JSON |
| `GET /api/chapters/:n` | one chapter, 82–105 (validated by Elysia's typebox schema) |
| `GET /api/random` | a random chapter |
| `GET /api/colophon` | prologue and colophon text |
| `GET /api/health` | `{ ok: true, chapters: 24, books: 3 }` |

## Local development

```sh
npm install
npm run dev          # http://127.0.0.1:3007 — tsx (resolves the .js import specifiers) with @elysiajs/node
npm run embed        # regenerate src/embedded.ts after editing public/*
```

## Interactions

- **Contents** (top bar, or the link under the prologue) opens the table of
  contents: three books, twenty-four chapters, click to jump. Esc closes it.
- **Scroll** through the chapters; the rail on the right is a column of ticks per
  book, and the counter at bottom-left tracks your place (`82 / 105`).
- **Arrow Down / Arrow Up** jump chapter to chapter.
- **Click** in a glyph chapter bursts the particles; in a pond chapter it drops a
  ripple; particles in glyph chapters push away from the cursor.
- **Sound** (top right) adds a low Web Audio drone and a chime on each chapter
  change. Nothing plays until it is switched on.
- `prefers-reduced-motion` gets static scenes and no transitions.

## Notes on the text

Chapters 82–105 are not ancient. They were written in December 2026 in the
cadence of the received book, as an appendix to a book that already ended well:
three books — where to stand, how to move, what to come back to. The colophon on
the page says so. The Chinese seals and chapter numerals are decorative; the
English verse is the text.

## Licence

MIT for the code. The verse is free to quote.

Live at <https://daoxu-gold.vercel.app>.

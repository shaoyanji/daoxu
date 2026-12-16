# 道續 · DAOXU

Five more chapters of the Dao De Jing — 82 to 86 — written in 2026 and drawn in
the browser.

The eighty-one chapters end with a sentence that has no answer. These five do
not try to close the book; they take up what the old text had no word for:
tools that act without a will, images that stand for what they are not, news
that arrives before the harvest, names that are handles rather than pots, and
rest.

Each chapter is a full viewport: a canvas scene written for it, a four-character
vermilion seal, the verse, and a title in English and Chinese.

| # | Chinese | Title | Seal | Scene |
|---|---------|-------|------|-------|
| 82 | 八十二 | Tools 器 | 善器不言 | a river turning a mill wheel it does not know about |
| 83 | 八十三 | Images 象 | 萬象非一 | a framed mountain, repeated into itself like mirrors |
| 84 | 八十四 | News 聞 | 信先於穫 | vermilion streaks overtaking the slow amber harvest |
| 85 | 八十五 | Names 名 | 名者柄也 | the character 名 built from 4,000 particles that scatter under the cursor |
| 86 | 八十六 | Rest 息 | 不息不倦 | a breathing pond of rings, ripples on click |

## Stack

- **[Elysia](https://elysiajs.com)** — the whole server: SSR of the page from
  `src/page.ts`, the JSON API, and the three assets (`/style.css`, `/app.js`,
  `/og.jpg`). Deployed zero-config on Vercel: `src/index.ts` default-exports the
  Elysia app, no `listen()`.
- **No frontend framework, no build step.** `public/app.js` is plain ES modules
  with five Canvas 2D scenes, one `requestAnimationFrame` loop driven by
  IntersectionObserver, an optional Web Audio drone (off by default), and a
  scroll-driven rail.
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
| `GET /api/chapters` | book + all five chapters as JSON |
| `GET /api/chapters/:n` | one chapter, 82–86 (validated by Elysia's typebox schema) |
| `GET /api/random` | a random chapter |
| `GET /api/colophon` | prologue and colophon text |
| `GET /api/health` | `{ ok: true, chapters: 5 }` |

## Local development

```sh
npm install
npm run dev          # http://127.0.0.1:3007 — tsx (resolves the .js import specifiers) with @elysiajs/node
npm run embed        # regenerate src/embedded.ts after editing public/*
```

## Interactions

- **Scroll** through the chapters; the rail on the right tracks the active one
  and its numeral.
- **Arrow Down / Arrow Up** jump chapter to chapter.
- **Click** in chapter 85 bursts the particles; in 86 it drops a ripple; the
  particles in 85 push away from the cursor.
- **Sound** (top right) adds a low Web Audio drone and a chime on each chapter
  change. Nothing plays until it is switched on.
- `prefers-reduced-motion` gets static scenes and no transitions.

## Notes on the text

Chapters 82–86 are not ancient. They were written in December 2026 in the
cadence of the received book, as an appendix to a book that already ended well.
The colophon on the page says so. The Chinese four-character seals and the
chapter numerals are decorative; the English verse is the text.

## Licence

MIT for the code. The verse is free to quote.

Live at <https://daoxu-gold.vercel.app>.

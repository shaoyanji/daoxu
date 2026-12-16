import { BOOK, BOOKS, CHAPTERS, PROLOGUE, COLOPHON, type Chapter } from "./content.js";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const SITE = "https://daoxu-gold.vercel.app";
const BOOK_ACCENT: Record<number, string> = { 1: "#7fa99b", 2: "#c9a35e", 3: "#9fb3c8" };

function verse(ch: Chapter) {
  return ch.stanzas
    .map(
      (stanza) =>
        `<p>${stanza.map((line) => `<span>${esc(line)}</span>`).join("<br />")}</p>`
    )
    .join("");
}

function chapter(ch: Chapter, i: number) {
  return `
  <article class="chapter chapter--${ch.scene}" id="ch-${ch.n}" data-n="${ch.n}" data-book="${ch.book}" data-scene="${ch.scene}" style="--accent:${ch.accent}" data-side="${i % 2 === 0 ? "left" : "right"}">
    <canvas class="scene" data-canvas="${ch.scene}" aria-hidden="true"${ch.glyph ? ` data-glyph="${ch.glyph}"` : ""}></canvas>
    <div class="chapter-inner">
      <header class="chapter-head">
        <span class="chapter-cn" aria-hidden="true">${ch.cn}</span>
        <span class="chapter-no">${ch.n}</span>
        <span class="chapter-rule" aria-hidden="true"></span>
      </header>
      <div class="seal" lang="zh" title="${esc(ch.sealEn)}">${ch.seal}</div>
      <h2 class="chapter-title">
        <span class="title-en">${esc(ch.title)}</span>
        <span class="title-cn" lang="zh" aria-hidden="true">${ch.cnTitle}</span>
      </h2>
      <div class="verse">${verse(ch)}</div>
    </div>
  </article>`;
}

function bookDivider(id: number) {
  const b = BOOKS.find((x) => x.id === id)!;
  return `
  <section class="book-divider" id="book-${b.id}" style="--accent:${BOOK_ACCENT[b.id]}" aria-label="${esc(b.name)} — ${esc(b.gloss)}">
    <div class="book-inner">
      <span class="book-ordinal" lang="zh">${b.ordinal}</span>
      <span class="book-cn" lang="zh">${b.cn}</span>
      <h2 class="book-name">${esc(b.name)}</h2>
      <p class="book-gloss">${esc(b.gloss)}<span class="book-range" lang="zh">${b.range}</span></p>
    </div>
  </section>`;
}

function body() {
  return BOOKS.map((b) => {
    const chapters = CHAPTERS.filter((c) => c.book === b.id);
    return (
      bookDivider(b.id) +
      chapters
        .map((c) => chapter(c, CHAPTERS.findIndex((x) => x.n === c.n)))
        .join("")
    );
  }).join("");
}

function rail() {
  return BOOKS.map((b) => {
    const ticks = CHAPTERS.filter((c) => c.book === b.id)
      .map(
        (ch) =>
          `<a href="#ch-${ch.n}" class="tick" data-n="${ch.n}" aria-label="Chapter ${ch.n}: ${esc(
            ch.title
          )}"><span class="tick-cn" lang="zh">${ch.cn}</span></a>`
      )
      .join("");
    return `<div class="tick-book" data-book="${b.id}" data-cn="${b.cn}" title="${esc(b.name)}">${ticks}</div>`;
  }).join("");
}

function toc() {
  return BOOKS.map(
    (b) => `<section class="toc-book">
        <h3 class="toc-heading"><span class="toc-ord" lang="zh">${b.ordinal}</span><span class="toc-cn" lang="zh">${b.cn}</span><span class="toc-name">${esc(b.name)}</span><span class="toc-gloss">${esc(b.gloss)}</span></h3>
        <ol class="toc-list">
          ${CHAPTERS.filter((c) => c.book === b.id)
            .map(
              (c) =>
                `<li><a href="#ch-${c.n}" class="toc-link"><span class="toc-no">${c.n}</span><span class="toc-title">${esc(
                  c.title
                )}</span><span class="toc-char" lang="zh">${c.cnTitle}</span></a></li>`
            )
            .join("")}
        </ol>
      </section>`
  ).join("");
}

export function renderPage(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${BOOK.title} · ${BOOK.latin} — ${BOOK.subtitle}</title>
  <meta name="description" content="Twenty-four chapters the Tao Te Ching never wrote, in three books — 處 The Place, 行 The Course, 歸 The Return. A visual continuation of the Dao De Jing: Low, Of No Use, The Gap, The Guest, The Last, The Still, The Late, The Shadow, Tools, The Blade, The Net, Tidings, Names, The Oath, The Debt, The Neighbour, The Seed, Winter, Fire, The Mountain, The Mirror, The Dust, The Giver, The Dark." />
  <meta name="theme-color" content="#07070a" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${BOOK.title} · ${BOOK.latin} — ${BOOK.subtitle}" />
  <meta property="og:description" content="Twenty-four chapters the Tao Te Ching never wrote, drawn in the browser." />
  <meta property="og:url" content="${SITE}/" />
  <meta property="og:image" content="${SITE}/og.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${SITE}/og.jpg" />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='10' fill='%23c8412b'/%3E%3Ctext x='32' y='44' font-size='36' text-anchor='middle' fill='%23f3ead6' font-family='serif'%3E%E9%81%93%3C/text%3E%3C/svg%3E" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Ma+Shan+Zheng&family=Noto+Serif+SC:wght@200;300;400;500&display=swap" />
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <a class="skip" href="#ch-82">Skip to the chapters</a>
  <div class="grain" aria-hidden="true"></div>
  <div class="vignette" aria-hidden="true"></div>
  <div class="cursor" aria-hidden="true"></div>

  <header class="bar">
    <a class="brand" href="#top" aria-label="Daoxu — home">
      <span class="seal-mark" lang="zh">道續</span>
      <span class="brand-text"><span class="brand-latin">DAO XU</span><span class="brand-sub">an impossible appendix</span></span>
    </a>
    <div class="bar-right">
      <span class="bar-range" lang="zh">${BOOK.range}</span>
      <button class="contents-btn" id="contents-btn" type="button" aria-haspopup="dialog" aria-expanded="false"><span class="contents-icon" aria-hidden="true"><i></i><i></i><i></i></span><span class="contents-label">Contents</span></button>
      <button class="sound" id="sound" type="button" aria-pressed="false" aria-label="Toggle ambient sound"><span class="sound-bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="sound-label">Sound off</span></button>
    </div>
  </header>

  <main id="top">
    <section class="hero" id="hero" aria-label="Introduction">
      <canvas data-canvas="hero" aria-hidden="true"></canvas>
      <p class="eyebrow">An impossible appendix</p>
      <div class="hero-inner">
        <h1><span class="hero-cn" lang="zh">${BOOK.title}</span><span class="hero-latin">${BOOK.latin}</span></h1>
        <p class="lede">Twenty-four chapters the <em>Tao Te Ching</em> never wrote —<br />three books: where to stand, how to move, what to come back to.</p>
      </div>
      <a class="scrollhint" href="#book-1" aria-label="Begin reading"><span>begin</span><i></i></a>
    </section>

    <section class="prologue" aria-label="Prologue">
      <div class="prologue-inner">
        ${PROLOGUE.map((line) => `<p>${esc(line)}</p>`).join("")}
        <span class="seal-mini" lang="zh">續</span>
      </div>
      <a class="toc-prologue" href="#contents-btn" id="open-toc">table of contents</a>
    </section>

    ${body()}

    <section class="colophon" aria-label="Colophon">
      <div class="colophon-inner">
        <span class="colophon-mark" lang="zh">道續</span>
        <div class="colophon-text">
          ${COLOPHON.map((p) => `<p>${esc(p)}</p>`).join("")}
        </div>
        <div class="colophon-links">
          <a href="/api/chapters">read the JSON</a>
          <a href="/api/chapters/82">chapter 82 as JSON</a>
          <a href="/api/books">the three books</a>
          <a href="https://github.com/shaoyanji/daoxu">source on GitHub</a>
          <a href="#" id="random">open at random</a>
        </div>
        <p class="fine">Typeset in Cormorant Garamond, Noto Serif SC and Ma Shan Zheng. Drawn in the browser with canvas. Served by Elysia on Vercel.</p>
      </div>
    </section>
  </main>

  <nav class="rail" aria-label="Chapters">${rail()}</nav>
  <div class="chip" id="chip" aria-hidden="true"><span class="chip-no">82</span><span class="chip-of">/ 105</span></div>
  <div class="progress" aria-hidden="true"><span></span></div>

  <div class="toc" id="toc" hidden>
    <div class="toc-panel" role="dialog" aria-modal="true" aria-label="Contents">
      <button class="toc-close" id="toc-close" type="button" aria-label="Close contents">×</button>
      <p class="toc-eyebrow"><span class="toc-eyebrow-cn" lang="zh">道續</span> · twenty-four chapters in three books</p>
      <div class="toc-books">${toc()}</div>
    </div>
  </div>

  <script type="module" src="/app.js"></script>
</body>
</html>`;
}

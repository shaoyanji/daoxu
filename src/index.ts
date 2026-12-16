import { Elysia, t } from "elysia";
import { BOOK, BOOKS, CHAPTERS, COLOPHON, PROLOGUE } from "./content.js";
import { CSS, JS, OG } from "./embedded.js";
import { renderPage } from "./page.js";

const asset = (body: string, type: string) =>
  new Response(body, {
    headers: {
      "content-type": type,
      "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });

const HTML_HEADERS = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
};

const json = (body: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(body, null, 2), {
    ...init,
    headers: { "content-type": "application/json; charset=utf-8", ...(init?.headers ?? {}) },
  });

const app = new Elysia({ name: "daoxu" })
  .get("/", () => new Response(renderPage(), { headers: HTML_HEADERS }))

  .get("/style.css", () => asset(CSS, "text/css; charset=utf-8"))
  .get("/app.js", () => asset(JS, "text/javascript; charset=utf-8"))

  .get("/og.jpg", () =>
    new Response(Buffer.from(OG, "base64"), {
      headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=3600, s-maxage=86400" },
    })
  )

  .get("/api", () => ({
    name: "daoxu",
    description: "Chapters 82–105 of the Dao De Jing, continued in three books.",
    endpoints: ["/api/books", "/api/chapters", "/api/chapters/:n", "/api/random", "/api/colophon", "/api/health"],
  }))

  .get("/api/books", () => ({
    book: { title: BOOK.title, latin: BOOK.latin, subtitle: BOOK.subtitle, chapters: BOOK.chapters },
    books: BOOKS,
  }))

  .get("/api/chapters", () => ({
    book: { title: BOOK.title, latin: BOOK.latin, subtitle: BOOK.subtitle, chapters: BOOK.chapters },
    books: BOOKS,
    chapters: CHAPTERS,
  }))

  .get(
    "/api/chapters/:n",
    ({ params, set }) => {
      const chapter = CHAPTERS.find((c) => c.n === params.n);
      if (!chapter) {
        set.status = 404;
        return { error: "no such chapter", chapter: params.n, range: [82, 105] };
      }
      return chapter;
    },
    { params: t.Object({ n: t.Numeric({ minimum: 82, maximum: 105 }) }) }
  )

  .get("/api/random", () => CHAPTERS[Math.floor(Math.random() * CHAPTERS.length)])

  .get("/api/colophon", () => ({ prologue: PROLOGUE, colophon: COLOPHON }))

  .get("/api/health", () => ({ ok: true, chapters: CHAPTERS.length, books: BOOKS.length }));

export default app;

# AGENTS.md

## Cursor Cloud specific instructions

This repo is a small Node.js (>=18, tested on Node 22) toolkit for scraping and serving offline mirrors of the Noomo Agency websites. There is **no build step, no linter, and no real test suite** — `npm test` is a placeholder that exits 1. Dependencies install with `npm install` (only `@mendable/firecrawl-js` and `dotenv` are declared). The `package.json` `type` is `commonjs`, but all scripts are ESM `.mjs` files.

Runnable pieces (see `README.md` and `package.json` scripts for the canonical commands):

- `npm run serve:storytelling` — static server (`serve-storytelling.mjs`) for the pre-scraped `output-noomo/mirror/` on `http://127.0.0.1:8000`. The scraped output is committed, so this runs without scraping first. This is the primary app.
- Full multi-site mirror in `output-noomo-full/` is served with `python3 -m http.server 8001 --directory ./output-noomo-full` (per README). `output-noomo-full/mirror-index.html` is a plain HTML landing page that renders anywhere.
- `npm run scrape:noomo` and the `download-noomo-*.mjs` scripts hit the **live** noomoagency.com (and optionally the Firecrawl API), so they need outbound network. The Firecrawl key is optional and read from `.env` (`FIRECRAWL_API_KEY`); scraping falls back to fetch-only without it.

Non-obvious gotchas:

- `serve-noomo-mirror.mjs` imports `express`, which is **not** a declared dependency and is not installed by `npm install`. It will fail with `ERR_MODULE_NOT_FOUND` unless you `npm install express` separately. Prefer the documented `python3 -m http.server` command for the full mirror instead.
- The mirrored sites are built Nuxt 3 + Three.js/WebGL apps. In a headless / GPU-less environment (like Cursor Cloud), the 3D pages (`/`, `/contacts`, `/cases/*`, and the `noomoagency.com`/`labs` pages) stay stuck on the site's loading spinner and never reveal content. Chrome 148 needs `--enable-unsafe-swiftshader` for software WebGL, and even with it the heavy scene does not finish initializing. This is a **pre-existing, documented limitation** (README "Notes"), not a setup failure. Verify the servers work via `curl` (HTTP 200 + correct MIME types for pages/assets) or via the plain-HTML `output-noomo-full/mirror-index.html`, not by expecting the 3D scene to render.

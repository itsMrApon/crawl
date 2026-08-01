# Noomo site mirror & scrape tools

Tools to download and serve offline copies of Noomo Agency websites.

## storytelling.noomoagency.com

### Setup

```bash
cp .env.example .env   # optional — only needed for Firecrawl markdown export
npm install
```

### Scrape (all 9 pages)

```bash
npm run scrape:noomo
```

This downloads **9 routes** (not 2):

| Route | Description |
|-------|-------------|
| `/` | Home — scroll-driven 3D storytelling experience |
| `/contacts` | Contact page |
| `/cases/amd-ai-factory` | Case study |
| `/cases/coinbase-warriors` | Case study |
| `/cases/intel-ai-io` | Case study |
| `/cases/noomo-labs` | Case study |
| `/cases/noomo-valentime` | Case study |
| `/cases/salesforce-agentforce-360` | Case study |
| `/cases/vogue-business-archival` | Case study |

The old scraper only found 2 pages because Firecrawl follows `<a href>` links. The `/cases/*` routes are **client-side Nuxt routes** (discovered from the JS bundle, not from HTML links).

Output:

- `output-noomo/pages/` — raw HTML + JSON per page
- `output-noomo/assets/` — models, textures, audio, `_nuxt` bundles
- `output-noomo/mirror/` — flat structure ready to serve locally
- `output-noomo/manifest.json` — route list and scrape status

### Serve locally

```bash
npm run serve:storytelling
# → http://127.0.0.1:8000
```

---

## noomoagency.com + labs.noomoagency.com

These are in `output-noomo-full/` (downloaded separately).

```bash
node download-noomo-all.mjs        # initial mirror
node download-noomo-complete.mjs   # work, insights, project pages
python3 -m http.server 8001 --directory ./output-noomo-full
```

---

## Converting the mirror to a real project

The downloaded site is a **built Nuxt 3 SPA** using **Three.js** (WebGL), **GSAP** (scroll animations), and bundled/minified JS. You cannot simply "import" the mirror — you rebuild the app using the mirror as reference.

### Recommended approach: Nuxt 3 + Three.js + GSAP (matches original stack)

```bash
npx nuxi init noomo-storytelling-study
cd noomo-storytelling-study
npm install three gsap @types/three
npm install -D @nuxtjs/tailwindcss
```

**Project structure to aim for:**

```
app/
  pages/
    index.vue              ← home scroll experience
    contacts.vue
    cases/[slug].vue       ← dynamic case routes
  components/
    three/                 ← Three.js scene, crystals, camera
    ui/                    ← header, footer, mobile menu
composables/
  useScrollTimeline.ts     ← GSAP ScrollTrigger logic
public/
  models/                  ← copy from output-noomo/mirror/models/
  textures/                ← copy from output-noomo/mirror/textures/
  audio/                   ← copy from output-noomo/mirror/audio/
  timelines/               ← GLB camera animation files
```

**Study workflow:**

1. Copy assets from `output-noomo/mirror/` into your `public/` folder.
2. Open `output-noomo/mirror/_nuxt/*.js` in Chrome DevTools (pretty-print) to read minified logic — search for `ScrollTrigger`, `GLTFLoader`, `cases/`.
3. Rebuild one scene at a time: preloader → crystal scroll → case overlay → contacts ice shader.
4. Use `@tresjs/nuxt` or plain `three` with a `<canvas ref>` in a Vue component.

### Alternative: Next.js (App Router)

Same assets in `public/`. Use `"use client"` for all Three.js/GSAP components.

```bash
npx create-next-app@latest noomo-study --typescript --tailwind --app
npm install three gsap @react-three/fiber @react-three/drei
```

- `app/page.tsx` — home experience (client component)
- `app/contacts/page.tsx`
- `app/cases/[slug]/page.tsx`
- Wrap Three.js in `@react-three/fiber` `<Canvas>`.
- Use GSAP ScrollTrigger in `useEffect` with a scroll container ref.

### What you can reuse directly from the mirror

| Asset | Location | Use |
|-------|----------|-----|
| GLB models | `mirror/models/`, `mirror/timelines/` | Three.js `GLTFLoader` |
| Textures / HDR | `mirror/textures/` | Materials, environment maps |
| Audio | `mirror/audio/` | UI hover + background music |
| Fonts | `mirror/_nuxt/*.ttf`, `*.otf` | CSS `@font-face` |
| SVG icons | `mirror/images/svg/` | UI components |

### What you must rewrite (not copy-paste)

- All Vue/React components (minified in `_nuxt/*.js`)
- GSAP scroll timelines and crystal text overlays
- Three.js scene graph, shaders, fluid sim, post-processing
- Router / page transitions

### Practical tips

- Start with **contacts page** — simpler (ice shader, no scroll timeline).
- Use [gltf.report](https://gltf.report) to inspect `.glb` camera paths in `timelines/`.
- GSAP ScrollTrigger scrub values are in `FZFS71Nt.js` — search for `scrollStart` / `scrollEnd`.
- The home page is one long scroll scene, not separate URLs — that is why only `/` + `/cases/*` + `/contacts` exist.

---

## Notes

- WebGL may show "Error creating WebGL context" in headless scrapers — normal; works in a real browser.
- Firecrawl API key is optional; scrape works with fetch-only fallback.
- Respect Noomo's copyright — use mirrors for learning/study, not commercial redistribution.

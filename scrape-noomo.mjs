import "dotenv/config";
import FirecrawlApp from "@mendable/firecrawl-js";
import fs from "node:fs/promises";
import path from "node:path";

const targetUrl = "https://storytelling.noomoagency.com/";
const outputDir = path.resolve(process.cwd(), "output-noomo");
const pageDir = path.join(outputDir, "pages");
const assetDir = path.join(outputDir, "assets");
const mirrorDir = path.join(outputDir, "mirror");
const mirrorBase = "http://127.0.0.1:8000";
const maxPages = 30;

// Nuxt routes discovered from the JS bundle (Firecrawl link crawl misses client-side /cases/* routes)
const knownRoutes = [
  "/",
  "/contacts",
  "/cases/amd-ai-factory",
  "/cases/coinbase-warriors",
  "/cases/intel-ai-io",
  "/cases/noomo-labs",
  "/cases/noomo-valentime",
  "/cases/salesforce-agentforce-360",
  "/cases/vogue-business-archival"
];

const extraAssetPaths = [
  "/fav.png",
  "/og_image.jpg",
  "/_nuxt/index.CeGRoErV.css",
  "/_nuxt/N9wcHCtb.js",
  "/_nuxt/TTNeorisTrialRegular.CykOY4gR.ttf",
  "/_nuxt/fonnts.com-theseasons-it.CUCq9ttA.otf",
  "/audio/BG_music_ST.mp3",
  "/audio/ReleaseSpirit.mp3",
  "/audio/hover1.mp3",
  "/audio/hover2.mp3",
  "/audio/hover3.mp3",
  "/audio/hover4.mp3",
  "/audio/hover5.mp3",
  "/images/loader.gif",
  "/images/svg/buttonStar.svg",
  "/images/svg/close.svg",
  "/images/svg/cursor_border.svg",
  "/images/svg/fromError.svg",
  "/images/svg/logo.svg",
  "/images/svg/logo2.svg",
  "/images/svg/logoSimple.svg",
  "/images/svg/soundBorder.svg",
  "/images/text_icons/black_bird.svg",
  "/images/text_icons/black_bird_2.svg",
  "/images/text_icons/fater_white.svg",
  "/images/text_icons/flow_white.svg",
  "/images/text_icons/pixelBird.png",
  "/libs/draco/draco_decoder.wasm",
  "/libs/draco/draco_wasm_wrapper.js",
  "/models/crystal0.glb",
  "/models/crystal1.glb",
  "/models/crystal2.glb",
  "/models/crystal3.glb",
  "/models/crystal4.glb",
  "/models/crystal5.glb",
  "/models/crystal6.glb",
  "/models/feather.glb",
  "/models/v20.glb",
  "/textures/404.jpg",
  "/textures/LDR_RG01_0.png",
  "/textures/contact.jpg",
  "/textures/crystals/0.jpg",
  "/textures/crystals/1.jpg",
  "/textures/crystals/2.jpg",
  "/textures/crystals/3.jpg",
  "/textures/crystals/4.jpg",
  "/textures/crystals/5.jpg",
  "/textures/crystals/6.jpg",
  "/textures/ftrail.jpg",
  "/textures/ice.jpg",
  "/textures/iced.jpg",
  "/textures/icen.jpg",
  "/textures/icon.png",
  "/textures/mountains.png",
  "/textures/noises.jpg",
  "/textures/sprite.png",
  "/textures/waves.jpg",
  "/textures/wooden_studio_19_1k.hdr",
  "/timelines/cam-mob.glb",
  "/timelines/cam.glb",
  "/timelines/dev.glb",
  "/videos/cases/LabsCase.mp4",
  "/videos/cases/LabsCaseMobile.mp4",
  "/videos/cases/CoinbaseCase.mp4",
  "/videos/cases/CoinbaseCaseMobile.mp4",
  "/videos/cases/SFcase.mp4",
  "/videos/cases/SFcaseMobile.mp4",
  "/videos/cases/VogueCase.mp4",
  "/videos/cases/VogueCaseMobile.mp4",
  "/videos/cases/AMDcase.mp4",
  "/videos/cases/AMDcaseMobile.mp4",
  "/videos/cases/AiCase.mp4",
  "/videos/cases/AiCaseMobile.mp4",
  "/videos/cases/ValentimeCase.mp4",
  "/videos/cases/ValentimeCaseMobile.mp4"
];

function normalizeUrl(rawUrl, baseUrl) {
  try {
    return new URL(rawUrl, baseUrl).toString();
  } catch {
    return null;
  }
}

function isSameOrigin(url, baseUrl) {
  try {
    const parsedUrl = new URL(url);
    const parsedBase = new URL(baseUrl);
    return parsedUrl.origin === parsedBase.origin;
  } catch {
    return false;
  }
}

function toSafeFileName(rawUrl) {
  try {
    const parsedUrl = new URL(rawUrl);
    const pathname = parsedUrl.pathname.replace(/\/+$/u, "") || "/";
    const segments = pathname.split("/").filter(Boolean);

    if (segments.length === 0) {
      return "index";
    }

    return segments.join("-") || "index";
  } catch {
    return "page";
  }
}

function toMirrorPagePath(rawUrl) {
  try {
    const parsedUrl = new URL(rawUrl);
    const pathname = parsedUrl.pathname.replace(/\/+$/u, "") || "/";

    if (pathname === "/") {
      return path.join(mirrorDir, "index.html");
    }

    return path.join(mirrorDir, pathname, "index.html");
  } catch {
    return path.join(mirrorDir, "page.html");
  }
}

function toAssetFilePath(rawUrl, baseUrl) {
  try {
    const parsedUrl = new URL(rawUrl, baseUrl);
    const pathname = parsedUrl.pathname === "/" ? "/index.html" : parsedUrl.pathname;
    const extension = path.extname(pathname);

    if (extension) {
      return path.join(assetDir, pathname.replace(/^\//u, ""));
    }

    return path.join(assetDir, pathname.replace(/^\//u, ""), "index.html");
  } catch {
    return path.join(assetDir, "asset");
  }
}

function toPageFilePath(rawUrl) {
  const safeFileName = toSafeFileName(rawUrl);
  return path.join(pageDir, `${safeFileName}.html`);
}

function rewriteAssetUrls(html) {
  return html.replaceAll("https://storytelling.noomoagency.com", mirrorBase);
}

function extractLinks(html, baseUrl) {
  const links = [];
  const regex = /(?:href|src)=['"]([^'"]+)['"]/giu;

  for (const match of html.matchAll(regex)) {
    const rawLink = match[1];
    if (!rawLink || rawLink.startsWith("data:") || rawLink.startsWith("mailto:") || rawLink.startsWith("tel:")) {
      continue;
    }

    const normalized = normalizeUrl(rawLink, baseUrl);
    if (!normalized) {
      continue;
    }

    if (isSameOrigin(normalized, targetUrl)) {
      links.push(normalized);
    }
  }

  return [...new Set(links)];
}

function isStaticAsset(rawUrl) {
  try {
    const parsedUrl = new URL(rawUrl);
    const pathname = parsedUrl.pathname.toLowerCase();
    return /\.(css|js|mjs|png|jpg|jpeg|gif|webp|svg|ico|woff2?|ttf|eot|json|map|txt|mp4|webm|ogg|mp3|wav|zip|gz|pdf|glb|hdr|wasm)$/u.test(pathname);
  } catch {
    return false;
  }
}

function isPageUrl(rawUrl) {
  try {
    const parsedUrl = new URL(rawUrl);
    if (!isSameOrigin(rawUrl, targetUrl)) {
      return false;
    }
    return !isStaticAsset(rawUrl);
  } catch {
    return false;
  }
}

async function writeTextFile(filePath, content) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, content, "utf8");
}

async function writeBinaryFile(filePath, buffer) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, buffer);
}

async function extractRoutesFromBundles() {
  const routes = new Set(knownRoutes);
  const nuxtDir = path.join(assetDir, "_nuxt");

  let files = [];
  try {
    files = await fs.readdir(nuxtDir);
  } catch {
    return [...routes];
  }

  for (const file of files) {
    if (!file.endsWith(".js")) {
      continue;
    }

    const content = await fs.readFile(path.join(nuxtDir, file), "utf8");
    for (const match of content.matchAll(/"(\/cases\/[a-z0-9-]+)"/giu)) {
      routes.add(match[1]);
    }
  }

  return [...routes];
}

async function extractAssetPathsFromBundles() {
  const assetPaths = new Set(extraAssetPaths);
  const nuxtDir = path.join(assetDir, "_nuxt");

  let files = [];
  try {
    files = await fs.readdir(nuxtDir);
  } catch {
    return [...assetPaths];
  }

  for (const file of files) {
    if (!file.endsWith(".js")) {
      continue;
    }

    const content = await fs.readFile(path.join(nuxtDir, file), "utf8");
    for (const match of content.matchAll(/"(\/[a-zA-Z0-9_./-]+\.(?:glb|jpg|jpeg|png|gif|webp|svg|ico|woff2?|ttf|otf|json|mp3|mp4|webm|wav|hdr|wasm|css))"/giu)) {
      assetPaths.add(match[1]);
    }

    // Vite lazy-chunk map uses relative paths like "./_slug_.DjiABMH0.css"
    for (const match of content.matchAll(/"\.\/([a-zA-Z0-9_./-]+\.(?:js|css))"/giu)) {
      assetPaths.add(`/_nuxt/${match[1]}`);
    }
  }

  // CSS url(/path/to/asset) references (e.g. cursor_border.svg)
  for (const file of files) {
    if (!file.endsWith(".css")) {
      continue;
    }

    const content = await fs.readFile(path.join(nuxtDir, file), "utf8");
    for (const match of content.matchAll(/url\(\s*['"]?(\/[a-zA-Z0-9_./-]+\.[a-zA-Z0-9]+)['"]?\s*\)/giu)) {
      assetPaths.add(match[1]);
    }
  }

  return [...assetPaths];
}

async function downloadPage(url, depth, app) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    }
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const html = await response.text();
  const rewrittenHtml = rewriteAssetUrls(html);
  const pageFilePath = toPageFilePath(url);
  const mirrorPagePath = toMirrorPagePath(url);

  await writeTextFile(pageFilePath, rewrittenHtml);
  await writeTextFile(mirrorPagePath, rewrittenHtml);

  const pageData = {
    url,
    depth,
    metadata: {
      status: response.status,
      contentType: response.headers.get("content-type")
    },
    html
  };

  if (app) {
    try {
      const firecrawlResponse = await app.scrapeUrl(url, {
        formats: ["markdown"],
        onlyMainContent: false
      });
      pageData.markdown = firecrawlResponse?.markdown ?? null;
      if (pageData.markdown) {
        await writeTextFile(path.join(pageDir, `${toSafeFileName(url)}.md`), pageData.markdown);
      }
    } catch {
      // Markdown is optional; raw HTML is what matters for the mirror
    }
  }

  await writeTextFile(path.join(pageDir, `${toSafeFileName(url)}.json`), JSON.stringify(pageData, null, 2));

  const discoveredLinks = extractLinks(html, url);
  for (const discoveredLink of discoveredLinks) {
    if (isStaticAsset(discoveredLink)) {
      await downloadAsset(discoveredLink, url);
    }
  }

  return discoveredLinks;
}

async function downloadAsset(rawUrl, baseUrl) {
  const normalizedUrl = normalizeUrl(rawUrl, baseUrl);
  if (!normalizedUrl || !isSameOrigin(normalizedUrl, targetUrl)) {
    return false;
  }

  const assetPath = toAssetFilePath(normalizedUrl, baseUrl);
  const mirrorAssetPath = path.join(mirrorDir, path.relative(assetDir, assetPath));

  try {
    await fs.access(assetPath);
    await fs.mkdir(path.dirname(mirrorAssetPath), { recursive: true });
    await fs.copyFile(assetPath, mirrorAssetPath);
    return true;
  } catch {
    // not cached yet
  }

  const response = await fetch(normalizedUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    }
  });

  if (!response.ok) {
    return false;
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  await writeBinaryFile(assetPath, buffer);
  await writeBinaryFile(mirrorAssetPath, buffer);
  return true;
}

async function createMobileVideoFallbacks() {
  const casesDir = path.join(assetDir, "videos/cases");
  const mobileToDesktop = {
    "LabsCaseMobile.mp4": "LabsCase.mp4"
  };

  for (const [mobileName, desktopName] of Object.entries(mobileToDesktop)) {
    const mobilePath = path.join(casesDir, mobileName);
    const desktopPath = path.join(casesDir, desktopName);

    try {
      await fs.access(mobilePath);
    } catch {
      try {
        await fs.access(desktopPath);
        await writeBinaryFile(mobilePath, await fs.readFile(desktopPath));
        console.log(`Created mobile fallback: videos/cases/${mobileName}`);
      } catch {
        // desktop source missing too
      }
    }
  }
}

async function syncAssetsToMirror() {
  async function copyDir(source, destination) {
    await fs.mkdir(destination, { recursive: true });
    const entries = await fs.readdir(source, { withFileTypes: true });

    for (const entry of entries) {
      const sourcePath = path.join(source, entry.name);
      const destinationPath = path.join(destination, entry.name);

      if (entry.isDirectory()) {
        await copyDir(sourcePath, destinationPath);
      } else {
        await fs.mkdir(path.dirname(destinationPath), { recursive: true });
        await fs.copyFile(sourcePath, destinationPath);
      }
    }
  }

  await copyDir(assetDir, mirrorDir);
}

async function main() {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  const app = apiKey ? new FirecrawlApp({ apiKey }) : null;

  await fs.mkdir(outputDir, { recursive: true });
  await fs.mkdir(pageDir, { recursive: true });
  await fs.mkdir(assetDir, { recursive: true });
  await fs.mkdir(mirrorDir, { recursive: true });

  console.log("Downloading known assets...");
  for (const assetPath of extraAssetPaths) {
    await downloadAsset(assetPath, targetUrl);
  }

  const routes = await extractRoutesFromBundles();
  const pageUrls = routes.map((route) => normalizeUrl(route, targetUrl)).filter(Boolean);
  const scrapedPages = [];
  const failedPages = [];

  console.log(`\nDownloading ${pageUrls.length} pages (including ${pageUrls.length - 2} case-study routes)...\n`);

  for (const url of pageUrls) {
    if (scrapedPages.length >= maxPages) {
      break;
    }

    try {
      await downloadPage(url, 0, app);
      scrapedPages.push(url);
      console.log(`Saved ${url}`);
    } catch (error) {
      failedPages.push({ url, error: error?.message ?? String(error) });
      console.warn(`Skipping ${url}:`, error?.message ?? error);
    }
  }

  const bundleAssets = await extractAssetPathsFromBundles();
  let downloadedAssets = 0;
  for (const assetPath of bundleAssets) {
    if (await downloadAsset(assetPath, targetUrl)) {
      downloadedAssets += 1;
    }
  }

  await createMobileVideoFallbacks();
  await syncAssetsToMirror();

  const manifest = {
    targetUrl,
    scraper: app ? "fetch+firecrawl-markdown" : "fetch",
    scrapedAt: new Date().toISOString(),
    totalPages: scrapedPages.length,
    expectedPages: pageUrls.length,
    routes: routes,
    pages: scrapedPages,
    failedPages,
    assetsDownloaded: downloadedAssets,
    mirrorDir,
    serveCommand: "npm run serve:storytelling"
  };

  await writeTextFile(path.join(outputDir, "manifest.json"), JSON.stringify(manifest, null, 2));

  console.log(`\nFinished crawl. Wrote ${scrapedPages.length}/${pageUrls.length} pages to ${outputDir}`);
  console.log(`Local mirror ready at ${mirrorDir}`);
  console.log(`Run: npm run serve:storytelling → http://127.0.0.1:8000`);

  if (failedPages.length > 0) {
    console.warn(`\n${failedPages.length} page(s) failed — see manifest.json for details.`);
  }
}

main().catch((error) => {
  console.error("Scrape failed:", error?.message ?? error);
  process.exit(1);
});

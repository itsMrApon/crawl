import fs from "node:fs/promises";
import path from "node:path";

const targetUrl = "https://storytelling.noomoagency.com";
const outputDir = path.resolve(process.cwd(), "output-noomo");
const pageDir = path.join(outputDir, "pages");

const resourcePaths = [
  "/_nuxt/CbdjwYMp.js",
  "/_nuxt/CoNJmAYZ.js",
  "/_nuxt/FZFS71Nt.js",
  "/_nuxt/N9wcHCtb.js",
  "/_nuxt/TTNeorisTrialRegular.CykOY4gR.ttf",
  "/_nuxt/builds/meta/78d24864-e7ac-4700-9d87-77655fc8a92f.json",
  "/_nuxt/entry.BEbxiOYI.css",
  "/_nuxt/fonnts.com-theseasons-it.CUCq9ttA.otf",
  "/_nuxt/index.CeGRoErV.css",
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
  "/timelines/dev.glb"
];

const htmlUrl = `${targetUrl}/`;
const htmlDestination = path.join(pageDir, "index.html");
const contactsHtmlDestination = path.join(pageDir, "contacts.html");

function unescapeQuotedHtml(text) {
  const prefix = 'Result: "';
  if (text.startsWith(prefix) && text.endsWith('"')) {
    const inner = text.slice(prefix.length, -1);
    return inner.replaceAll('\\"', '"');
  }

  return text;
}

async function saveText(filePath, content) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, content, "utf8");
}

async function saveBinary(filePath, buffer) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, buffer);
}

async function fetchBuffer(sourceUrl) {
  const response = await fetch(sourceUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${sourceUrl}: ${response.status}`);
  }

  return Buffer.from(await response.arrayBuffer());
}

async function main() {
  await fs.mkdir(pageDir, { recursive: true });

  const homepageHtml = unescapeQuotedHtml(await (await fetch(`${htmlUrl}`, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    }
  })).text());

  const contactsHtml = unescapeQuotedHtml(await (await fetch(`${targetUrl}/contacts`, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    }
  })).text());

  await saveText(htmlDestination, homepageHtml.replaceAll(targetUrl, "").replaceAll("https://storytelling.noomoagency.com", ""));
  await saveText(contactsHtmlDestination, contactsHtml.replaceAll(targetUrl, "").replaceAll("https://storytelling.noomoagency.com", ""));

  for (const resourcePath of resourcePaths) {
    const sourceUrl = new URL(resourcePath, targetUrl).toString();
    const destination = path.join(pageDir, resourcePath.replace(/^\//, ""));
    const buffer = await fetchBuffer(sourceUrl);
    await saveBinary(destination, buffer);
    console.log(`saved ${resourcePath}`);
  }

  await saveText(path.join(outputDir, "manifest.json"), JSON.stringify({
    targetUrl,
    scrapedAt: new Date().toISOString(),
    totalPages: 2,
    pages: [
      `${targetUrl}/`,
      `${targetUrl}/contacts`
    ]
  }, null, 2));
}

main().catch(error => {
  console.error(error?.message ?? error);
  process.exit(1);
});
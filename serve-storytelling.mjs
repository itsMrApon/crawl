import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 8000;
const MIRROR_DIR = path.join(__dirname, "output-noomo", "mirror");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".wav": "audio/wav",
  ".glb": "model/gltf-binary",
  ".hdr": "application/octet-stream",
  ".wasm": "application/wasm"
};

async function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const candidates = [];

  if (decoded === "/" || decoded === "") {
    candidates.push(path.join(MIRROR_DIR, "index.html"));
  } else {
    const direct = path.join(MIRROR_DIR, decoded.replace(/^\//u, ""));
    candidates.push(direct);

    if (!path.extname(direct)) {
      candidates.push(path.join(direct, "index.html"));
    }
  }

  for (const candidate of candidates) {
    try {
      const stat = await fs.stat(candidate);
      if (stat.isFile()) {
        return candidate;
      }
    } catch {
      // try next candidate
    }
  }

  return null;
}

const server = http.createServer(async (req, res) => {
  try {
    const filePath = await resolveFile(req.url ?? "/");

    if (!filePath) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] ?? "application/octet-stream";
    const isText = contentType.startsWith("text/") || contentType.includes("javascript") || contentType.includes("json") || contentType.includes("svg");

    const body = isText ? await fs.readFile(filePath, "utf8") : await fs.readFile(filePath);

    res.writeHead(200, { "Content-Type": contentType });
    res.end(body);
  } catch (error) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(error?.message ?? "Server error");
  }
});

server.listen(PORT, () => {
  console.log(`\nStorytelling mirror server running at http://127.0.0.1:${PORT}`);
  console.log(`Serving: ${MIRROR_DIR}\n`);
  console.log("Routes:");
  console.log("  • http://127.0.0.1:8000/");
  console.log("  • http://127.0.0.1:8000/contacts");
  console.log("  • http://127.0.0.1:8000/cases/coinbase-warriors");
  console.log("  • http://127.0.0.1:8000/cases/salesforce-agentforce-360");
  console.log("  • (+ 5 more case routes)\n");
});

server.on("error", (error) => {
  if (error?.code === "EADDRINUSE") {
    console.error(`\nPort ${PORT} is already in use. Either:`);
    console.error(`  1. Open http://127.0.0.1:${PORT} (a server may already be running)`);
    console.error(`  2. Stop it: lsof -ti :${PORT} | xargs kill`);
    console.error(`  3. Then run: npm run serve:storytelling\n`);
    process.exit(1);
  }

  throw error;
});

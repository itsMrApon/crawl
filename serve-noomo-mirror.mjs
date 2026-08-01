import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 8002;
const MIRROR_DIR = path.join(__dirname, 'output-noomo-full');

// Serve noomoagency.com at /noomoagency
app.use('/noomoagency', express.static(path.join(MIRROR_DIR, 'noomoagency.com'), {
  extensions: ['html'],
  index: 'index.html'
}));

// Serve labs.noomoagency.com at /labs
app.use('/labs', express.static(path.join(MIRROR_DIR, 'labs.noomoagency.com'), {
  extensions: ['html'],
  index: 'index.html'
}));

// Serve shared assets (CDN files)
app.use('/cdn-prismic', express.static(path.join(MIRROR_DIR, 'noomoagency.com', 'cdn-prismic')));
app.use('/cdn-noomo-website', express.static(path.join(MIRROR_DIR, 'noomoagency.com', 'cdn-noomo-website')));

// Serve _nuxt bundles from noomoagency.com (shared across routes)
app.use('/_nuxt', express.static(path.join(MIRROR_DIR, 'noomoagency.com', '_nuxt')));

// Home page index
app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Noomo Sites - Local Mirror</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .container {
      background: white;
      border-radius: 12px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      max-width: 600px;
      padding: 40px;
    }
    h1 {
      color: #181520;
      margin-bottom: 10px;
      font-size: 28px;
    }
    .subtitle {
      color: #666;
      margin-bottom: 30px;
    }
    .link-section {
      margin: 30px 0;
    }
    .link-section h2 {
      font-size: 16px;
      color: #333;
      margin-bottom: 15px;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-weight: 600;
    }
    .links {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    a {
      display: block;
      padding: 14px 18px;
      background: #f5f7ff;
      color: #667eea;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 500;
      transition: all 0.3s ease;
      border-left: 4px solid #667eea;
    }
    a:hover {
      background: #667eea;
      color: white;
      transform: translateX(4px);
    }
    .info {
      background: #f0f4ff;
      padding: 15px;
      border-radius: 8px;
      margin-top: 30px;
      font-size: 13px;
      color: #555;
      line-height: 1.6;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🌐 Noomo Sites Mirror</h1>
    <p class="subtitle">Complete offline copy of all Noomo websites</p>

    <div class="link-section">
      <h2>🏢 Noomo Agency</h2>
      <div class="links">
        <a href="/noomoagency/">Home</a>
        <a href="/noomoagency/our-story/">Our Story</a>
        <a href="/noomoagency/work/">Work</a>
        <a href="/noomoagency/insights/">Insights</a>
        <a href="/noomoagency/connect/">Connect</a>
        <a href="/noomoagency/privacy-policy/">Privacy Policy</a>
      </div>
    </div>

    <div class="link-section">
      <h2>🧪 Noomo Labs</h2>
      <div class="links">
        <a href="/labs/">Home</a>
        <a href="/labs/work/">Work</a>
        <a href="/labs/contact/">Contact</a>
        <a href="/labs/privacy-policy/">Privacy Policy</a>
      </div>
    </div>

    <div class="info">
      <strong>📁 Mirror Info:</strong><br>
      All pages are downloaded and available offline. Static assets (images, fonts, styles) and Nuxt/Vue bundles are included.
      3D scenes may not render due to WebGL limitations—this is a pre-existing issue on the live site.
    </div>
  </div>
</body>
</html>`);
});

app.listen(PORT, () => {
  console.log(`\n✨ Noomo Mirror Server running!`);
  console.log(`\n🌐 Access at: http://127.0.0.1:${PORT}`);
  console.log(`\n📚 Available routes:`);
  console.log(`   • http://127.0.0.1:${PORT}/noomoagency/`);
  console.log(`   • http://127.0.0.1:${PORT}/noomoagency/work/`);
  console.log(`   • http://127.0.0.1:${PORT}/noomoagency/connect/`);
  console.log(`   • http://127.0.0.1:${PORT}/noomoagency/insights/`);
  console.log(`   • http://127.0.0.1:${PORT}/labs/`);
  console.log(`   • http://127.0.0.1:${PORT}/labs/work/`);
  console.log(`   • http://127.0.0.1:${PORT}/labs/contact/\n`);
});

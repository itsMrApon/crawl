import fs from 'fs';
import path from 'path';
import https from 'https';

const OUTPUT_BASE = './output-noomo-full';

const URLS_TO_FETCH = [
  { url: 'https://noomoagency.com/', domain: 'noomoagency.com', filename: 'index.html' },
  { url: 'https://noomoagency.com/our-story', domain: 'noomoagency.com', filename: 'our-story/index.html' },
  { url: 'https://noomoagency.com/?ref=labs', domain: 'noomoagency.com', filename: 'index-ref-labs.html' },
  { url: 'https://labs.noomoagency.com/', domain: 'labs.noomoagency.com', filename: 'index.html' },
  { url: 'https://labs.noomoagency.com/contact', domain: 'labs.noomoagency.com', filename: 'contact/index.html' },
  { url: 'https://labs.noomoagency.com/work', domain: 'labs.noomoagency.com', filename: 'work/index.html' },
];

// Assets to download for each domain
const NOOMOAGENCY_ASSETS = [
  'https://noomoagency.com/backgrounds/background_min.png',
  'https://noomoagency.com/logos/preloadLogoadjusted.svg',
  'https://noomoagency.com/icons/oiG.svg',
  'https://noomoagency.com/icons/smallArrow.svg',
  'https://noomoagency.com/icons/smallArrowBlack.svg',
  'https://noomoagency.com/icons/linkArrow.svg',
  'https://noomoagency.com/icons/formheart.svg',
  'https://noomoagency.com/mobileRev/mrev1.png',
  'https://noomoagency.com/mobileRev/mrev2.png',
  'https://noomoagency.com/mobileRev/mrev3.png',
  'https://noomoagency.com/mobileRev/mrev4.png',
  // Prismic images
  'https://images.prismic.io/noomo-website/d1540b34-7469-46a0-a26f-9a7f3ba19417_c4.svg',
  'https://images.prismic.io/noomo-website/847be5e9-48b7-42d2-a503-cc3fb731ed8f_c3.svg',
  'https://images.prismic.io/noomo-website/56a5a406-fd30-43f7-8ff2-49e8e236b21c_c2.svg',
  'https://images.prismic.io/noomo-website/aCviGidWJ-7kSUZA_Salesforce.png',
  'https://images.prismic.io/noomo-website/aCvjASdWJ-7kSUZF_Group2147206774.png',
  'https://images.prismic.io/noomo-website/aCvjAidWJ-7kSUZG_Coinbase.png',
  'https://images.prismic.io/noomo-website/27789fd1-ec4e-435d-af99-bcfb944976cc_OlegOlha.png',
  'https://images.prismic.io/noomo-website/Z4BVgJbqstJ99SeI_cbpreviewcase890-2.png',
  'https://images.prismic.io/noomo-website/659dc956531ac2845a274565_ai.io_prev.png',
  'https://images.prismic.io/noomo-website/Z-nW43dAxsiBwF5s_clipperspreview.png',
  'https://images.prismic.io/noomo-website/Z7eAs57c43Q3gCFe_Percipio670x760_Nero_AI_Image_Compressor_High.png',
  'https://images.prismic.io/noomo-website/ZymDw68jQArT0LrA_JDCase-1-.png',
  'https://images.prismic.io/noomo-website/Z3248JbqstJ99Jri_Labspreview.png',
  'https://images.prismic.io/noomo-website/ZymDwq8jQArT0Lq__BeatCase-1-.png',
  'https://images.prismic.io/noomo-website/aCvdiCdWJ-7kSUYS_valentimepreview.png',
  'https://images.prismic.io/noomo-website/aBPhr_IqRLdaBzP-_redbulllogo.png',
  'https://images.prismic.io/noomo-website/aBN8OvIqRLdaByan_Salesforce.png',
  'https://images.prismic.io/noomo-website/aTITrnNYClf9n11W_AMDlogo-2.png',
  'https://images.prismic.io/noomo-website/aBN8CvIqRLdaByaX_Coinbase.png',
  'https://images.prismic.io/noomo-website/aBN74vIqRLdaByaU_Cadence.png',
  'https://images.prismic.io/noomo-website/aBN8F_IqRLdaByaY_Intel.png',
  'https://images.prismic.io/noomo-website/aBN8JPIqRLdaByaZ_Sumsung.png',
  'https://images.prismic.io/noomo-website/aBN-mvIqRLdaBycR_YoloCreditUnion.png',
  'https://images.prismic.io/noomo-website/aBN8MPIqRLdaByah_SpaceNeedle.png',
  'https://images.prismic.io/noomo-website/aBN8UPIqRLdaByaq_Group2147206769.png',
  'https://images.prismic.io/noomo-website/aBN8WvIqRLdaBya0_Lifehouse.png',
  'https://images.prismic.io/noomo-website/aBN8ZPIqRLdaBya2_Percipiohealth.png',
  'https://images.prismic.io/noomo-website/aBN8bfIqRLdaBybD_Middlefinance.png',
  'https://images.prismic.io/noomo-website/aBN8e_IqRLdaBybN_Onelinehealth.png',
  'https://images.prismic.io/noomo-website/aBN8hfIqRLdaBybP_Dressx.png',
  'https://noomo-website.cdn.prismic.io/noomo-website/a63dd3d8-1982-41d0-9cdd-9031b47ee4b4_light+as+air.svg',
];

const LABS_ASSETS = [
  'https://labs.noomoagency.com/images/icons/textLightning.svg',
  'https://labs.noomoagency.com/images/icons/textFace.svg',
  'https://labs.noomoagency.com/images/icons/textPlus.svg',
  'https://labs.noomoagency.com/images/icons/WavesOff.png',
  'https://labs.noomoagency.com/images/icons/Waves.png',
  'https://labs.noomoagency.com/images/icons/JelIcon.svg',
  'https://labs.noomoagency.com/images/icons/patternCus1.png',
  'https://labs.noomoagency.com/images/icons/patternCus2.png',
  'https://labs.noomoagency.com/images/icons/restartIcon.svg',
  'https://labs.noomoagency.com/images/icons/Logo_labs.svg',
  'https://labs.noomoagency.com/images/icons/arrowNext.svg',
  'https://labs.noomoagency.com/images/icons/heart.svg',
];

function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function fetchBuffer(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { timeout: 10000 }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

function fetchText(url) {
  return fetchBuffer(url).then((buf) => buf.toString('utf-8'));
}

function rewriteHtmlForLocalServing(html, domain) {
  let result = html;
  
  // Rewrite domain-specific absolute URLs to relative paths
  if (domain === 'noomoagency.com') {
    result = result
      .replace(/https:\/\/noomoagency\.com\//g, '/')
      .replace(/https:\/\/images\.prismic\.io\//g, '/cdn-prismic/')
      .replace(/https:\/\/noomo-website\.cdn\.prismic\.io\//g, '/cdn-noomo-website/');
  } else if (domain === 'labs.noomoagency.com') {
    result = result
      .replace(/https:\/\/labs\.noomoagency\.com\//g, '/')
      .replace(/https:\/\/noomoagency\.com\//g, '/../noomoagency.com/')
      .replace(/https:\/\/images\.prismic\.io\//g, '/cdn-prismic/')
      .replace(/https:\/\/noomo-website\.cdn\.prismic\.io\//g, '/cdn-noomo-website/');
  }
  
  return result;
}

function getLocalPath(url, domain) {
  if (url.includes('images.prismic.io')) {
    const filename = url.split('/').pop();
    return path.join(OUTPUT_BASE, domain, 'cdn-prismic', filename);
  } else if (url.includes('noomo-website.cdn.prismic.io')) {
    const filename = url.split('/').pop();
    return path.join(OUTPUT_BASE, domain, 'cdn-noomo-website', filename);
  } else if (url.includes('noomoagency.com')) {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname === '/' ? '/index.html' : urlObj.pathname;
    return path.join(OUTPUT_BASE, 'noomoagency.com', pathname.slice(1));
  } else if (url.includes('labs.noomoagency.com')) {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname === '/' ? '/index.html' : urlObj.pathname;
    return path.join(OUTPUT_BASE, 'labs.noomoagency.com', pathname.slice(1));
  }
  return null;
}

async function downloadAsset(url) {
  try {
    const domain = url.includes('labs.noomoagency.com') ? 'labs.noomoagency.com' : 'noomoagency.com';
    const localPath = getLocalPath(url, domain);
    
    if (!localPath) {
      console.log(`⚠️  Skip: ${url} (unknown structure)`);
      return;
    }
    
    ensureDir(localPath);
    const buffer = await fetchBuffer(url);
    fs.writeFileSync(localPath, buffer);
    console.log(`✅ Downloaded: ${localPath}`);
  } catch (err) {
    console.error(`❌ Failed: ${url} - ${err.message}`);
  }
}

async function downloadPage(pageConfig) {
  try {
    console.log(`\n📄 Fetching: ${pageConfig.url}`);
    const html = await fetchText(pageConfig.url);
    const rewritten = rewriteHtmlForLocalServing(html, pageConfig.domain);
    
    const localPath = path.join(OUTPUT_BASE, pageConfig.domain, pageConfig.filename);
    ensureDir(localPath);
    fs.writeFileSync(localPath, rewritten, 'utf-8');
    console.log(`✅ Saved: ${localPath}`);
    
    return { domain: pageConfig.domain, url: pageConfig.url };
  } catch (err) {
    console.error(`❌ Failed to fetch ${pageConfig.url}: ${err.message}`);
    return null;
  }
}

async function main() {
  console.log('🚀 Starting full Noomo mirror download...\n');

  // Create base directory
  if (!fs.existsSync(OUTPUT_BASE)) {
    fs.mkdirSync(OUTPUT_BASE, { recursive: true });
  }

  // Download all pages
  console.log('═══════════════════════════════════════');
  console.log('📥 DOWNLOADING HTML PAGES');
  console.log('═══════════════════════════════════════');
  
  for (const pageConfig of URLS_TO_FETCH) {
    await downloadPage(pageConfig);
  }

  // Download all assets
  console.log('\n═══════════════════════════════════════');
  console.log('📥 DOWNLOADING ASSETS (noomoagency.com)');
  console.log('═══════════════════════════════════════');
  
  for (const asset of NOOMOAGENCY_ASSETS) {
    await downloadAsset(asset);
  }

  console.log('\n═══════════════════════════════════════');
  console.log('📥 DOWNLOADING ASSETS (labs.noomoagency.com)');
  console.log('═══════════════════════════════════════');
  
  for (const asset of LABS_ASSETS) {
    await downloadAsset(asset);
  }

  // Create index file listing all mirrors
  const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Noomo Mirror Index</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 40px; color: #333; }
    h1 { color: #000; }
    a { color: #0066cc; text-decoration: none; padding: 8px 0; display: block; }
    a:hover { text-decoration: underline; }
    section { margin: 30px 0; }
    h2 { color: #444; }
  </style>
</head>
<body>
  <h1>🌐 Noomo Mirror - Local Index</h1>
  <p>Full offline copy of Noomo websites and Noomo Labs</p>

  <section>
    <h2>🏢 Noomo Agency (noomoagency.com)</h2>
    <a href="/noomoagency.com/">Home</a>
    <a href="/noomoagency.com/our-story/">Our Story</a>
    <a href="/noomoagency.com/index-ref-labs.html">Home (?ref=labs)</a>
  </section>

  <section>
    <h2>🧪 Noomo Labs (labs.noomoagency.com)</h2>
    <a href="/labs.noomoagency.com/">Labs Home</a>
    <a href="/labs.noomoagency.com/work/">Work</a>
    <a href="/labs.noomoagency.com/contact/">Contact</a>
  </section>

  <section>
    <p><small>Downloaded on ${new Date().toISOString()}</small></p>
  </section>
</body>
</html>`;

  const indexPath = path.join(OUTPUT_BASE, 'mirror-index.html');
  fs.writeFileSync(indexPath, indexHtml, 'utf-8');
  console.log(`\n✅ Created: ${indexPath}`);

  // Save manifest
  const manifest = {
    description: 'Full mirror of Noomo websites',
    domains: [
      'noomoagency.com',
      'labs.noomoagency.com',
      'storytelling.noomoagency.com'
    ],
    pages: URLS_TO_FETCH,
    downloadedAt: new Date().toISOString(),
    totalAssets: NOOMOAGENCY_ASSETS.length + LABS_ASSETS.length + URLS_TO_FETCH.length,
    instructions: {
      local: 'Serve contents with: python3 -m http.server --directory ' + OUTPUT_BASE,
      urls: {
        noomoagency: 'http://127.0.0.1:8000/noomoagency.com/',
        labs: 'http://127.0.0.1:8000/labs.noomoagency.com/',
        index: 'http://127.0.0.1:8000/mirror-index.html'
      }
    }
  };

  const manifestPath = path.join(OUTPUT_BASE, 'MANIFEST.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
  console.log(`✅ Created: ${manifestPath}`);

  console.log('\n✨ Download complete!');
  console.log(`📁 Mirror location: ${OUTPUT_BASE}/`);
  console.log(`\n🚀 To serve locally, run:`);
  console.log(`   python3 -m http.server --directory ${OUTPUT_BASE} 8000`);
  console.log(`\n📖 Then visit: http://127.0.0.1:8000/mirror-index.html`);
}

main().catch(console.error);

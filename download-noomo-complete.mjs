import fs from 'fs';
import path from 'path';
import https from 'https';
import { URL } from 'url';

const OUTPUT_BASE = './output-noomo-full';
const DOWNLOADED_URLS = new Set();

// Pages we know we need to fetch
const KNOWN_PAGES = [
  // noomoagency.com pages
  { url: 'https://noomoagency.com/work', domain: 'noomoagency.com', filename: 'work/index.html' },
  { url: 'https://noomoagency.com/insights', domain: 'noomoagency.com', filename: 'insights/index.html' },
  { url: 'https://noomoagency.com/connect', domain: 'noomoagency.com', filename: 'connect/index.html' },
  { url: 'https://noomoagency.com/privacy-policy', domain: 'noomoagency.com', filename: 'privacy-policy/index.html' },
  
  // labs.noomoagency.com pages
  { url: 'https://labs.noomoagency.com/privacy-policy', domain: 'labs.noomoagency.com', filename: 'privacy-policy/index.html' },
];

// Known project/work slugs from the HTML we saw
const PROJECT_SLUGS = [
  'microsite-golden-state-warriors-and-coinbase-collectible',
  'creating-immersive-activation-ai-experience-for-intel-booth',
  'coinbase-la-clippers-digital-activation-website',
  'ui-ux-design-for-crisis-cleanup',
  'shaping-jasmina-denners-story-through-digital-storitelling',
  'noomo-labs-the-jellyfish',
  'ai-brand-activation-3d-music-case-study',
  'noomo-valentime-immersive-storytelling',
];

// Known insight slugs
const INSIGHT_SLUGS = [
  'vogue-business-gen-z-interactive-editorial-design',
  '3d-video-storytelling-product-launches',
  'noomo-labs-immersive-3d-website',
  'noomo-agency-best-websites-design-on-awwwards',
  'best-storytelling-websites',
  'easy-way-to-implement-3d-in-web',
  'the-power-of-digital-storytelling',
  '3d-websites-and-immersive-web-experiences-for-marketing',
];

function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function fetchBuffer(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { timeout: 15000 }, (res) => {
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
      .replace(/https:\/\/noomo-website\.cdn\.prismic\.io\//g, '/cdn-noomo-website/')
      .replace(/https:\/\/labs\.noomoagency\.com\//g, '/../labs.noomoagency.com/');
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
  const urlObj = new URL(url);
  let pathname = urlObj.pathname;
  
  if (pathname === '/' || pathname === '') {
    pathname = '/index.html';
  } else if (!pathname.endsWith('.html') && !pathname.includes('.')) {
    pathname = pathname + '/index.html';
  }
  
  return path.join(OUTPUT_BASE, domain, pathname.slice(1));
}

async function downloadPage(url, domain) {
  if (DOWNLOADED_URLS.has(url)) {
    console.log(`⏭️  Skip (already downloaded): ${url}`);
    return null;
  }
  
  try {
    console.log(`📄 Fetching: ${url}`);
    const html = await fetchText(url);
    const rewritten = rewriteHtmlForLocalServing(html, domain);
    
    const localPath = getLocalPath(url, domain);
    ensureDir(localPath);
    fs.writeFileSync(localPath, rewritten, 'utf-8');
    console.log(`✅ Saved: ${localPath}`);
    
    DOWNLOADED_URLS.add(url);
    return { domain, url, localPath };
  } catch (err) {
    console.error(`❌ Failed to fetch ${url}: ${err.message}`);
    return null;
  }
}

async function main() {
  console.log('🚀 Starting comprehensive Noomo mirror completion...\n');

  // Create base directory if needed
  if (!fs.existsSync(OUTPUT_BASE)) {
    fs.mkdirSync(OUTPUT_BASE, { recursive: true });
  }

  console.log('═══════════════════════════════════════');
  console.log('📥 DOWNLOADING MAIN PAGES');
  console.log('═══════════════════════════════════════\n');
  
  for (const pageConfig of KNOWN_PAGES) {
    await downloadPage(pageConfig.url, pageConfig.domain);
  }

  console.log('\n═══════════════════════════════════════');
  console.log('📥 DOWNLOADING PROJECT PAGES');
  console.log('═══════════════════════════════════════\n');
  
  for (const slug of PROJECT_SLUGS) {
    await downloadPage(
      `https://noomoagency.com/work/${slug}`,
      'noomoagency.com'
    );
  }

  console.log('\n═══════════════════════════════════════');
  console.log('📥 DOWNLOADING INSIGHT PAGES');
  console.log('═══════════════════════════════════════\n');
  
  for (const slug of INSIGHT_SLUGS) {
    await downloadPage(
      `https://noomoagency.com/insights/${slug}`,
      'noomoagency.com'
    );
  }

  console.log('\n═══════════════════════════════════════');
  console.log(`✨ Download complete!`);
  console.log('═══════════════════════════════════════\n');
  console.log(`📁 Mirror location: ${OUTPUT_BASE}/`);
  console.log(`📄 Total pages downloaded: ${DOWNLOADED_URLS.size}`);
  console.log(`\n🌐 Access at:`);
  console.log(`   • http://127.0.0.1:8001/noomoagency.com/`);
  console.log(`   • http://127.0.0.1:8001/labs.noomoagency.com/`);
  console.log(`   • http://127.0.0.1:8001/noomoagency.com/work/`);
  console.log(`   • http://127.0.0.1:8001/noomoagency.com/insights/`);
  console.log(`   • http://127.0.0.1:8001/noomoagency.com/connect/`);
}

main().catch(console.error);

/**
 * Automated Browser Accessibility (a11y) Audit Script
 * Starts a local HTTP preview server over the production `dist/` build,
 * opens real rendered public and login routes in Puppeteer across desktop & mobile
 * viewports, injects axe-core, and evaluates WCAG 2.0/2.1/2.2 A & AA rules.
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const puppeteer = require('puppeteer');
const axePath = require.resolve('axe-core');

const DIST_DIR = path.resolve(__dirname, '../dist');
const ROUTES = ['/', '/about', '/data-sources', '/methodology', '/login'];
const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'mobile', width: 390, height: 844 },
];
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.geojson': 'application/geo+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function startDistServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      try {
        const reqUrl = new URL(req.url, 'http://127.0.0.1');
        const pathname = decodeURIComponent(reqUrl.pathname);
        let filePath = path.join(DIST_DIR, pathname === '/' ? 'index.html' : pathname);

        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
          filePath = path.join(filePath, 'index.html');
        } else if (!fs.existsSync(filePath)) {
          filePath = path.join(DIST_DIR, 'index.html');
        }

        const buf = fs.readFileSync(filePath);
        const ext = path.extname(filePath);
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Content-Length': buf.length,
        });
        res.end(buf);
      } catch (err) {
        res.writeHead(500);
        res.end(String(err.message));
      }
    });

    server.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

async function gotoWithRetry(page, url) {
  await new Promise((r) => setTimeout(r, 150));
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  } catch (err) {
    if (String(err.message).includes('ERR_ABORTED')) {
      await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    } else {
      throw err;
    }
  }
}

async function runA11yAudit() {
  if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    console.error('❌ Production build not found in dist/. Run "npm run build" before "npm run lint:a11y".');
    process.exit(1);
  }

  console.log('🔍 Running browser axe-core WCAG 2.0/2.1/2.2 A/AA audit on rendered dist/ routes...\n');
  console.log('ℹ️  Note: Protected portal routes (/mp/*, /da/*) require live backend auth and are excluded.\n');

  const { server, baseUrl } = await startDistServer();
  const browser = await puppeteer.launch({ headless: true });

  const impactTotals = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  let totalViolationRules = 0;
  let overflowCount = 0;

  try {
    for (const vp of VIEWPORTS) {
      console.log(`── Viewport: ${vp.name} (${vp.width}×${vp.height}) ──`);
      for (const route of ROUTES) {
        const page = await browser.newPage();
        await page.setViewport({ width: vp.width, height: vp.height });
        await gotoWithRetry(page, `${baseUrl}${route}`);
        await new Promise((r) => setTimeout(r, 700));

        if (route === '/') {
          // Scroll briefly so lazy sections (Overview, How It Works, Key Features, RiskMap) mount and load
          await page.evaluate(() => window.scrollTo(0, 480));
          await new Promise((r) => setTimeout(r, 1000));
          await page.evaluate(() => window.scrollTo(0, 0));
          await new Promise((r) => setTimeout(r, 300));
        }

        const hasHorizontalOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );

        await page.addScriptTag({ path: axePath });
        const results = await page.evaluate(async (tags) => {
          return window.axe.run(document, {
            runOnly: { type: 'tag', values: tags },
          });
        }, AXE_TAGS);

        const routeViolations = results.violations;
        if (routeViolations.length === 0 && !hasHorizontalOverflow) {
          console.log(`  ✅ [PASS] ${vp.name} ${route} (0 violations, 0 overflow)`);
        } else {
          if (hasHorizontalOverflow) {
            overflowCount += 1;
            console.error(`  ❌ [FAIL] ${vp.name} ${route}: horizontal overflow detected`);
          }
          if (routeViolations.length > 0) {
            totalViolationRules += routeViolations.length;
            console.error(`  ❌ [FAIL] ${vp.name} ${route} (${routeViolations.length} rule violation(s)):`);
            for (const v of routeViolations) {
              const impact = v.impact || 'minor';
              if (impact in impactTotals) impactTotals[impact] += 1;
              console.error(`     - [${impact.toUpperCase()}] ${v.id}: ${v.help} (${v.nodes.length} node(s))`);
              for (const node of v.nodes.slice(0, 3)) {
                console.error(`       Target: ${node.target.join(', ')}`);
              }
            }
          }
        }

        await page.close();
      }
      console.log('');
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('───────────────────────────────────────────────────');
  console.log(
    `Summary across ${ROUTES.length * VIEWPORTS.length} rendered audits: ` +
      `Total=${totalViolationRules}, Critical=${impactTotals.critical}, ` +
      `Serious=${impactTotals.serious}, Moderate=${impactTotals.moderate}, ` +
      `Minor=${impactTotals.minor}, HorizontalOverflow=${overflowCount}`
  );

  if (totalViolationRules === 0 && overflowCount === 0) {
    console.log('🎉 Accessibility Audit Complete: 0 automated axe-core violations and 0 overflow.');
    process.exit(0);
  } else {
    console.error('⚠️ Accessibility Audit failed. Resolve reported violations above.');
    process.exit(1);
  }
}

runA11yAudit().catch((err) => {
  console.error('Fatal error during a11y audit:', err);
  process.exit(1);
});

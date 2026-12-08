import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build as viteBuild } from 'vite';
import {
  PRERENDER_ROUTES,
  NOT_FOUND_METADATA,
  getRouteMetadata,
  applyMetadataToHtml,
  buildSitemapXml,
} from '../src/seo/routeMetadata.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.resolve(projectRoot, 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('prerender.js: dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const templateHtml = fs.readFileSync(templatePath, 'utf8');
// Place temporary SSR build inside node_modules so Node ESM resolves project dependencies cleanly
const ssrTempDir = path.join(projectRoot, 'node_modules', '.vite-ssr-prerender');

async function runPrerender() {
  try {
    // Compile the SSR bundle in production mode using the project's Vite config
    await viteBuild({
      root: projectRoot,
      configFile: path.join(projectRoot, 'vite.config.js'),
      mode: 'production',
      logLevel: 'silent',
      build: {
        ssr: path.join(projectRoot, 'src/entry-server.jsx'),
        outDir: ssrTempDir,
        emptyOutDir: true,
        rollupOptions: {
          output: {
            format: 'esm',
          },
        },
      },
    });

    const serverEntryPath = path.join(ssrTempDir, 'entry-server.js');
    const serverEntryUrl = pathToFileURL(serverEntryPath).href;
    const { renderRouteToHtml } = await import(serverEntryUrl);

    // 1. Prerender public SEO routes
    for (const route of PRERENDER_ROUTES) {
      const renderedMarkup = await renderRouteToHtml(route);

      if (!renderedMarkup || renderedMarkup.includes('Loading Portal...')) {
        throw new Error(
          `Prerendered output for "${route}" failed validation (empty or stuck in loading fallback).`
        );
      }

      if (!/<h1[\s>]/i.test(renderedMarkup)) {
        throw new Error(
          `Prerendered output for "${route}" is missing an <h1> heading.`
        );
      }

      let html = templateHtml.replace(
        /<div id="root"><\/div>/,
        `<div id="root" data-ssr-route="${route}">${renderedMarkup}</div>`
      );

      const metadata = getRouteMetadata(route);
      html = applyMetadataToHtml(html, metadata);

      const outputPath =
        route === '/'
          ? path.join(distDir, 'index.html')
          : path.join(distDir, route.replace(/^\//, ''), 'index.html');

      fs.mkdirSync(path.dirname(outputPath), { recursive: true });
      fs.writeFileSync(outputPath, html, 'utf8');
      console.log(`Prerendered ${route} -> ${outputPath}`);
    }

    // 2. Prerender Vercel static 404.html directly from the React NotFoundPage component
    const notFoundMarkup = await renderRouteToHtml('/__not_found__');
    if (!notFoundMarkup || notFoundMarkup.includes('Loading Portal...')) {
      throw new Error('Prerendered output for 404.html failed validation.');
    }

    let notFoundHtml = templateHtml.replace(
      /<div id="root"><\/div>/,
      `<div id="root" data-ssr-route="__404__">${notFoundMarkup}</div>`
    );
    notFoundHtml = applyMetadataToHtml(notFoundHtml, NOT_FOUND_METADATA);
    const notFoundOutputPath = path.join(distDir, '404.html');
    fs.writeFileSync(notFoundOutputPath, notFoundHtml, 'utf8');
    console.log(`Prerendered 404 -> ${notFoundOutputPath}`);

    // 3. Generate sitemap.xml in dist/ (and keep public/sitemap.xml aligned) from single source of truth
    const sitemapXml = buildSitemapXml();
    const distSitemapPath = path.join(distDir, 'sitemap.xml');
    const publicSitemapPath = path.join(projectRoot, 'public', 'sitemap.xml');
    fs.writeFileSync(distSitemapPath, sitemapXml, 'utf8');
    fs.writeFileSync(publicSitemapPath, sitemapXml, 'utf8');
    console.log(`Generated sitemap.xml -> ${distSitemapPath}`);

    console.log('React SSR prerendering and sitemap generation completed successfully.');
  } finally {
    fs.rmSync(ssrTempDir, { recursive: true, force: true });
  }
}

runPrerender().catch((err) => {
  console.error('Prerendering failed:', err);
  process.exit(1);
});

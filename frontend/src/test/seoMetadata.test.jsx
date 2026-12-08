import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { render, cleanup } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { usePageSeo } from '../hooks/usePageSeo';
import {
  SITE_URL,
  ROUTE_METADATA,
  NOT_FOUND_METADATA,
  buildPageTitle,
  isPrivateOrNonIndexablePath,
  applyMetadataToHtml,
  buildSitemapXml,
  buildBreadcrumbJsonLd,
} from '../seo/routeMetadata';

function SeoProbe({ config, args }) {
  usePageSeo(args ? args[0] : config, args?.[1], args?.[2]);
  return <div data-testid="seo-probe">ok</div>;
}

describe('SEO Route Metadata & usePageSeo Hook', () => {
  beforeEach(() => {
    document.head.innerHTML = `
      <title>Initial Title</title>
      <meta name="description" content="Initial description" />
      <meta property="og:description" content="Initial og desc" />
    `;
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    cleanup();
  });

  it('buildPageTitle appends brand once and avoids double-branding', () => {
    expect(buildPageTitle('Data Sources & Data Integrity | MPLADS Risk Monitor')).toBe(
      'Data Sources & Data Integrity | MPLADS Risk Monitor'
    );
    expect(buildPageTitle('About the Project | Smart India Hackathon Prototype')).toBe(
      'About the Project | Smart India Hackathon Prototype | MPLADS Risk Monitor'
    );
    expect(buildPageTitle('')).toBe('MPLADS Risk Monitor');
  });

  it('isPrivateOrNonIndexablePath detects private/auth routes without false positives', () => {
    expect(isPrivateOrNonIndexablePath('/mp')).toBe(true);
    expect(isPrivateOrNonIndexablePath('/mp/projects')).toBe(true);
    expect(isPrivateOrNonIndexablePath('/da')).toBe(true);
    expect(isPrivateOrNonIndexablePath('/da/review/123')).toBe(true);
    expect(isPrivateOrNonIndexablePath('/login')).toBe(true);

    expect(isPrivateOrNonIndexablePath('/')).toBe(false);
    expect(isPrivateOrNonIndexablePath('/about')).toBe(false);
    expect(isPrivateOrNonIndexablePath('/data-sources')).toBe(false);
    expect(isPrivateOrNonIndexablePath('/methodology')).toBe(false);
  });

  it('updates all 12 SEO/social head elements cleanly without duplicates on public navigation', () => {
    window.history.pushState({}, '', '/about');
    render(<SeoProbe config={ROUTE_METADATA['/about']} />);

    expect(document.title).toBe(ROUTE_METADATA['/about'].title);
    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(document.head.querySelector('meta[name="description"]').getAttribute('content')).toBe(
      ROUTE_METADATA['/about'].description
    );
    expect(document.head.querySelector('meta[name="robots"]').getAttribute('content')).toBe('index, follow');
    expect(document.head.querySelector('link[rel="canonical"]').getAttribute('href')).toBe(
      `${SITE_URL}/about`
    );
    expect(document.head.querySelector('meta[property="og:title"]').getAttribute('content')).toBe(
      ROUTE_METADATA['/about'].title
    );
    expect(document.head.querySelector('meta[property="og:url"]').getAttribute('content')).toBe(
      `${SITE_URL}/about`
    );
    expect(document.head.querySelector('meta[property="og:image"]').getAttribute('content')).toBe(
      `${SITE_URL}/images/og-preview.png`
    );
    expect(document.head.querySelector('meta[property="og:image:width"]').getAttribute('content')).toBe(
      '1200'
    );
    expect(document.head.querySelector('meta[property="og:image:height"]').getAttribute('content')).toBe(
      '630'
    );
    expect(document.head.querySelector('meta[name="twitter:card"]').getAttribute('content')).toBe(
      'summary_large_image'
    );
    expect(document.head.querySelector('meta[name="twitter:title"]').getAttribute('content')).toBe(
      ROUTE_METADATA['/about'].title
    );
    expect(document.head.querySelector('meta[name="twitter:description"]').getAttribute('content')).toBe(
      ROUTE_METADATA['/about'].description
    );
    expect(document.head.querySelector('meta[name="twitter:image"]').getAttribute('content')).toBe(
      `${SITE_URL}/images/og-preview.png`
    );

    // Navigate back to Home and ensure Home metadata overwrites About metadata
    cleanup();
    window.history.pushState({}, '', '/');
    render(<SeoProbe config={ROUTE_METADATA['/']} />);
    expect(document.title).toBe(ROUTE_METADATA['/'].title);
    expect(document.head.querySelector('link[rel="canonical"]').getAttribute('href')).toBe(`${SITE_URL}/`);
    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  });

  it('enforces noindex, nofollow on /login, 404, and /mp /da portal routes', () => {
    // First visit a public page with canonical
    window.history.pushState({}, '', '/data-sources');
    render(<SeoProbe config={ROUTE_METADATA['/data-sources']} />);
    expect(document.head.querySelector('link[rel="canonical"]')).not.toBeNull();

    // Navigate to MP portal; even if caller attempts index, follow, hook enforces noindex, nofollow
    cleanup();
    window.history.pushState({}, '', '/mp/projects');
    render(
      <SeoProbe
        args={[
          'My Projects | MP Portal',
          'Browse MP works.',
          { robots: 'index, follow' },
        ]}
      />
    );
    expect(document.title).toBe('My Projects | MP Portal | MPLADS Risk Monitor');
    expect(document.head.querySelector('meta[name="robots"]').getAttribute('content')).toBe(
      'noindex, nofollow'
    );
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();

    // Navigate to 404
    cleanup();
    window.history.pushState({}, '', '/missing-route');
    render(<SeoProbe config={NOT_FOUND_METADATA} />);
    expect(document.title).toBe('Page Not Found (404) | MPLADS Risk Monitor');
    expect(document.head.querySelector('meta[name="robots"]').getAttribute('content')).toBe(
      'noindex, nofollow'
    );
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it('applyMetadataToHtml injects BreadcrumbList JSON-LD on breadcrumb routes and removes it on others', () => {
    const baseHtml = `<!doctype html><html><head><title>Old</title></head><body><div id="root"></div></body></html>`;
    const result = applyMetadataToHtml(baseHtml, ROUTE_METADATA['/methodology']);
    expect(result).toContain('<title>Risk Methodology &amp; Heuristic Scoring | MPLADS Risk Monitor</title>');
    expect(result).toContain(`<link rel="canonical" href="${SITE_URL}/methodology" />`);
    expect(result).toContain('<meta name="robots" content="index, follow" />');
    expect(result).toContain('<meta property="og:url" content="https://mplad-risk-monitor.vercel.app/methodology" />');
    expect(result).toContain('<meta property="og:image" content="https://mplad-risk-monitor.vercel.app/images/og-preview.png" />');
    expect(result).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(result).toContain('"@type":"BreadcrumbList"');

    const schema = buildBreadcrumbJsonLd(ROUTE_METADATA['/about'].breadcrumbs);
    expect(schema['@type']).toBe('BreadcrumbList');
    expect(schema.itemListElement).toHaveLength(2);
    expect(schema.itemListElement[0].item).toBe(`${SITE_URL}/`);
    expect(schema.itemListElement[1].item).toBe(`${SITE_URL}/about`);

    const homeHtml = applyMetadataToHtml(result, ROUTE_METADATA['/']);
    expect(homeHtml).not.toContain('BreadcrumbList');
  });

  it('machine-readable llms-full.txt and ard.json match 0-100 scale, GeoJSON format, and prototype branding', () => {
    const publicDir = path.resolve(__dirname, '../../public');
    const llmsFull = fs.readFileSync(path.join(publicDir, 'llms-full.txt'), 'utf8');
    const ard = JSON.parse(fs.readFileSync(path.join(publicDir, '.well-known/ard.json'), 'utf8'));

    expect(llmsFull).toContain('0 to 100');
    expect(llmsFull).toContain('React Leaflet');
    expect(llmsFull).toContain('india_constituencies_simplified.geojson');
    expect(llmsFull).not.toContain('between 0.00 and 1.00');
    expect(llmsFull).not.toContain('TopoJSON');

    expect(ard.host.displayName).toContain('Prototype');
    expect(ard.entries.every((e) => !e.identifier.includes('gov.in'))).toBe(true);
  });

  it('buildSitemapXml generates clean canonical XML without login, private routes, or fake lastmod', () => {
    const xml = buildSitemapXml();
    expect(xml).toContain('<loc>https://mplad-risk-monitor.vercel.app/</loc>');
    expect(xml).toContain('<loc>https://mplad-risk-monitor.vercel.app/about</loc>');
    expect(xml).toContain('<loc>https://mplad-risk-monitor.vercel.app/data-sources</loc>');
    expect(xml).toContain('<loc>https://mplad-risk-monitor.vercel.app/methodology</loc>');
    expect(xml).not.toContain('vercel.app/login');
    expect(xml).not.toMatch(/vercel\.app\/mp(?:\/|<)/);
    expect(xml).not.toMatch(/vercel\.app\/da(?:\/|<)/);
    expect(xml).not.toContain('<changefreq>');
    expect(xml).not.toContain('<priority>');
    expect(xml).not.toContain('<lastmod>');
  });
});

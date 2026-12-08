export const SITE_URL = 'https://mplad-risk-monitor.vercel.app';
export const SITE_NAME = 'MPLADS Risk Monitor';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-preview.png`;
export const DEFAULT_OG_IMAGE_WIDTH = '1200';
export const DEFAULT_OG_IMAGE_HEIGHT = '630';
export const DEFAULT_OG_IMAGE_ALT =
  'MPLADS Risk Monitor — Independent Smart India Hackathon 2026 prototype for public fund surveillance and risk analytics across 543 parliamentary constituencies.';
export const DEFAULT_TWITTER_CARD = 'summary_large_image';

/**
 * Normalizes a URL pathname by removing trailing slashes (except for root '/').
 */
export function normalizeSeoPath(pathname) {
  if (!pathname || typeof pathname !== 'string') return '/';
  const cleaned = pathname.split('?')[0].split('#')[0].trim();
  if (!cleaned || cleaned === '/') return '/';
  return cleaned.replace(/\/+$/, '') || '/';
}

/**
 * Builds a canonical page title without duplicating the site brand name.
 */
export function buildPageTitle(rawTitle) {
  const title = typeof rawTitle === 'string' ? rawTitle.trim() : '';
  if (!title) return SITE_NAME;
  if (title.includes(SITE_NAME)) return title;
  return `${title} | ${SITE_NAME}`;
}

/**
 * Returns true if the pathname belongs to login or authenticated MP/DA portals,
 * which must remain non-indexable by search engines.
 */
export function isPrivateOrNonIndexablePath(pathname) {
  const normalized = normalizeSeoPath(pathname);
  return (
    normalized === '/login' ||
    normalized === '/mp' ||
    normalized.startsWith('/mp/') ||
    normalized === '/da' ||
    normalized.startsWith('/da/')
  );
}

/**
 * Single source of truth for public & auth route metadata.
 * Shared across static prerendering, XML sitemap generation (scripts/prerender.js),
 * and client-side navigation (usePageSeo).
 */
export const ROUTE_METADATA = {
  '/': {
    route: '/',
    title: 'MPLADS Risk Monitor | Fund Utilisation & Project Risk Analytics',
    description:
      'Independent Smart India Hackathon 2026 prototype for monitoring MPLADS fund utilisation, project completion rates, and heuristic risk scoring across 543 parliamentary constituencies.',
    canonical: `${SITE_URL}/`,
    robots: 'index, follow',
    ogType: 'website',
    ogTitle: 'MPLADS Risk Monitor | Fund Utilisation & Project Risk Analytics',
    ogDescription:
      'Independent Smart India Hackathon 2026 prototype for monitoring MPLADS fund utilisation, project completion rates, and heuristic risk scoring across 543 parliamentary constituencies.',
    ogUrl: `${SITE_URL}/`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: DEFAULT_OG_IMAGE_WIDTH,
    ogImageHeight: DEFAULT_OG_IMAGE_HEIGHT,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    twitterCard: DEFAULT_TWITTER_CARD,
    twitterTitle: 'MPLADS Risk Monitor | Fund Utilisation & Project Risk Analytics',
    twitterDescription:
      'Independent Smart India Hackathon 2026 prototype for monitoring MPLADS fund utilisation, project completion rates, and heuristic risk scoring across 543 parliamentary constituencies.',
    twitterImage: DEFAULT_OG_IMAGE,
  },
  '/about': {
    route: '/about',
    title: 'About the Project | Smart India Hackathon Prototype | MPLADS Risk Monitor',
    description:
      'Learn about MPLADS Risk Monitor: an independent Smart India Hackathon 2026 prototype demonstrating data-driven fund utilization monitoring, heuristic risk scoring, and public transparency.',
    canonical: `${SITE_URL}/about`,
    robots: 'index, follow',
    ogType: 'website',
    ogTitle: 'About the Project | Smart India Hackathon Prototype | MPLADS Risk Monitor',
    ogDescription:
      'Learn about MPLADS Risk Monitor: an independent Smart India Hackathon 2026 prototype demonstrating data-driven fund utilization monitoring, heuristic risk scoring, and public transparency.',
    ogUrl: `${SITE_URL}/about`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: DEFAULT_OG_IMAGE_WIDTH,
    ogImageHeight: DEFAULT_OG_IMAGE_HEIGHT,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    twitterCard: DEFAULT_TWITTER_CARD,
    twitterTitle: 'About the Project | Smart India Hackathon Prototype | MPLADS Risk Monitor',
    twitterDescription:
      'Learn about MPLADS Risk Monitor: an independent Smart India Hackathon 2026 prototype demonstrating data-driven fund utilization monitoring, heuristic risk scoring, and public transparency.',
    twitterImage: DEFAULT_OG_IMAGE,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'About the Project', url: `${SITE_URL}/about` },
    ],
  },
  '/data-sources': {
    route: '/data-sources',
    title: 'Data Sources & Data Integrity | MPLADS Risk Monitor',
    description:
      'Understand data provenance, derived metrics, and demonstration datasets utilized by the MPLADS Risk Monitor SIH prototype.',
    canonical: `${SITE_URL}/data-sources`,
    robots: 'index, follow',
    ogType: 'website',
    ogTitle: 'Data Sources & Data Integrity | MPLADS Risk Monitor',
    ogDescription:
      'Understand data provenance, derived metrics, and demonstration datasets utilized by the MPLADS Risk Monitor SIH prototype.',
    ogUrl: `${SITE_URL}/data-sources`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: DEFAULT_OG_IMAGE_WIDTH,
    ogImageHeight: DEFAULT_OG_IMAGE_HEIGHT,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    twitterCard: DEFAULT_TWITTER_CARD,
    twitterTitle: 'Data Sources & Data Integrity | MPLADS Risk Monitor',
    twitterDescription:
      'Understand data provenance, derived metrics, and demonstration datasets utilized by the MPLADS Risk Monitor SIH prototype.',
    twitterImage: DEFAULT_OG_IMAGE,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Data Sources & Integrity', url: `${SITE_URL}/data-sources` },
    ],
  },
  '/methodology': {
    route: '/methodology',
    title: 'Risk Methodology & Heuristic Scoring | MPLADS Risk Monitor',
    description:
      'Understand the 8-step anomaly detection pipeline, composite scoring weights, and heuristic risk algorithms powering the MPLADS Risk Monitor.',
    canonical: `${SITE_URL}/methodology`,
    robots: 'index, follow',
    ogType: 'website',
    ogTitle: 'Risk Methodology & Heuristic Scoring | MPLADS Risk Monitor',
    ogDescription:
      'Understand the 8-step anomaly detection pipeline, composite scoring weights, and heuristic risk algorithms powering the MPLADS Risk Monitor.',
    ogUrl: `${SITE_URL}/methodology`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: DEFAULT_OG_IMAGE_WIDTH,
    ogImageHeight: DEFAULT_OG_IMAGE_HEIGHT,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    twitterCard: DEFAULT_TWITTER_CARD,
    twitterTitle: 'Risk Methodology & Heuristic Scoring | MPLADS Risk Monitor',
    twitterDescription:
      'Understand the 8-step anomaly detection pipeline, composite scoring weights, and heuristic risk algorithms powering the MPLADS Risk Monitor.',
    twitterImage: DEFAULT_OG_IMAGE,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Risk Methodology', url: `${SITE_URL}/methodology` },
    ],
  },
  '/login': {
    route: '/login',
    title: 'Portal Sign In | MPLADS Risk Monitor',
    description:
      'Sign in to access the Member of Parliament (MP) or District Authority (DA) governance portal on MPLADS Risk Monitor.',
    canonical: null,
    robots: 'noindex, nofollow',
    ogType: 'website',
    ogTitle: 'Portal Sign In | MPLADS Risk Monitor',
    ogDescription:
      'Sign in to access the Member of Parliament (MP) or District Authority (DA) governance portal on MPLADS Risk Monitor.',
    ogUrl: `${SITE_URL}/login`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: DEFAULT_OG_IMAGE_WIDTH,
    ogImageHeight: DEFAULT_OG_IMAGE_HEIGHT,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    twitterCard: DEFAULT_TWITTER_CARD,
    twitterTitle: 'Portal Sign In | MPLADS Risk Monitor',
    twitterDescription:
      'Sign in to access the Member of Parliament (MP) or District Authority (DA) governance portal on MPLADS Risk Monitor.',
    twitterImage: DEFAULT_OG_IMAGE,
  },
};

export const NOT_FOUND_METADATA = {
  title: 'Page Not Found (404) | MPLADS Risk Monitor',
  description:
    'The requested page or project could not be located on the MPLADS governance portal.',
  canonical: null,
  robots: 'noindex, nofollow',
  ogType: 'website',
  ogTitle: 'Page Not Found (404) | MPLADS Risk Monitor',
  ogDescription:
    'The requested page or project could not be located on the MPLADS governance portal.',
  ogUrl: null,
  ogImage: DEFAULT_OG_IMAGE,
  ogImageWidth: DEFAULT_OG_IMAGE_WIDTH,
  ogImageHeight: DEFAULT_OG_IMAGE_HEIGHT,
  ogImageAlt: DEFAULT_OG_IMAGE_ALT,
  twitterCard: DEFAULT_TWITTER_CARD,
  twitterTitle: 'Page Not Found (404) | MPLADS Risk Monitor',
  twitterDescription:
    'The requested page or project could not be located on the MPLADS governance portal.',
  twitterImage: DEFAULT_OG_IMAGE,
};

/**
 * Only public informational pages are prerendered for SEO indexing.
 */
export const PRERENDER_ROUTES = ['/', '/about', '/data-sources', '/methodology'];

/**
 * Indexable canonical URLs derived directly from ROUTE_METADATA for sitemap generation.
 */
export const SITEMAP_ROUTES = PRERENDER_ROUTES.map((route) => ROUTE_METADATA[route]).filter(
  (meta) => meta && typeof meta.canonical === 'string' && !String(meta.robots).includes('noindex')
);

export function getRouteMetadata(pathname) {
  const normalized = normalizeSeoPath(pathname);
  return ROUTE_METADATA[normalized] || ROUTE_METADATA['/'];
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates clean sitemap.xml containing only canonical, indexable public URLs.
 * Unnecessary fields (<changefreq>, <priority>) and unreliable build-time <lastmod> dates are omitted.
 */
export function buildSitemapXml() {
  const urlsXml = SITEMAP_ROUTES.map(
    (meta) => `  <url>\n    <loc>${escapeXml(meta.canonical)}</loc>\n  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;
}

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceOrInsertHeadTag(html, regex, replacementTag) {
  if (regex.test(html)) {
    return html.replace(regex, replacementTag);
  }
  return html.replace('</head>', `    ${replacementTag}\n  </head>`);
}

export function buildBreadcrumbJsonLd(breadcrumbs) {
  if (!Array.isArray(breadcrumbs) || breadcrumbs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

function removeHeadTag(html, regex) {
  return html.replace(regex, '');
}

/**
 * Injects route-specific SEO metadata into a built HTML template string without creating duplicate tags.
 */
export function applyMetadataToHtml(html, metadata) {
  const title = buildPageTitle(metadata.title);
  const description = metadata.description || '';
  const robots = metadata.robots || 'index, follow';
  const canonical =
    metadata.canonical === null
      ? null
      : metadata.canonical || `${SITE_URL}${normalizeSeoPath(metadata.route)}`;
  const ogTitle = buildPageTitle(metadata.ogTitle || title);
  const ogDescription = metadata.ogDescription || description;
  const ogUrl = metadata.ogUrl === null ? null : metadata.ogUrl || canonical;
  const ogImage = metadata.ogImage || DEFAULT_OG_IMAGE;
  const ogImageWidth = metadata.ogImageWidth || DEFAULT_OG_IMAGE_WIDTH;
  const ogImageHeight = metadata.ogImageHeight || DEFAULT_OG_IMAGE_HEIGHT;
  const ogImageAlt = metadata.ogImageAlt || DEFAULT_OG_IMAGE_ALT;
  const twitterCard = metadata.twitterCard || DEFAULT_TWITTER_CARD;
  const twitterTitle = buildPageTitle(metadata.twitterTitle || title);
  const twitterDescription = metadata.twitterDescription || description;
  const twitterImage = metadata.twitterImage || ogImage;

  let output = html;

  output = replaceOrInsertHeadTag(
    output,
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtmlText(title)}</title>`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtmlAttr(description)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${escapeHtmlAttr(robots)}" />`
  );

  if (canonical) {
    output = replaceOrInsertHeadTag(
      output,
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeHtmlAttr(canonical)}" />`
    );
  } else {
    output = removeHeadTag(output, /\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi);
  }

  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtmlAttr(ogTitle)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtmlAttr(ogDescription)}" />`
  );

  if (ogUrl) {
    output = replaceOrInsertHeadTag(
      output,
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeHtmlAttr(ogUrl)}" />`
    );
  } else {
    output = removeHeadTag(output, /\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/gi);
  }

  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+property="og:image:width"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:width" content="${escapeHtmlAttr(ogImageWidth)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+property="og:image:height"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:height" content="${escapeHtmlAttr(ogImageHeight)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(ogImageAlt)}" />`
  );

  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+name="twitter:card"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:card" content="${escapeHtmlAttr(twitterCard)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtmlAttr(twitterTitle)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtmlAttr(twitterDescription)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtmlAttr(twitterImage)}" />`
  );

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(metadata.breadcrumbs);
  if (breadcrumbJsonLd) {
    const safeJson = JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c');
    output = replaceOrInsertHeadTag(
      output,
      /<script\s+id="seo-breadcrumb-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script id="seo-breadcrumb-jsonld" type="application/ld+json">${safeJson}</script>`
    );
  } else {
    output = removeHeadTag(
      output,
      /\s*<script\s+id="seo-breadcrumb-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi
    );
  }

  return output;
}

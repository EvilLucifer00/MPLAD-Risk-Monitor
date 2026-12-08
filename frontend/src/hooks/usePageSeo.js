import { useEffect } from 'react';
import {
  SITE_URL,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_WIDTH,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_TWITTER_CARD,
  buildPageTitle,
  normalizeSeoPath,
  isPrivateOrNonIndexablePath,
  buildBreadcrumbJsonLd,
} from '../seo/routeMetadata';

function upsertHeadElement(selector, tagName, attributes) {
  const existing = document.head.querySelectorAll(selector);
  let element = existing[0] || null;

  for (let i = 1; i < existing.length; i += 1) {
    existing[i].parentNode?.removeChild(existing[i]);
  }

  if (!element) {
    element = document.createElement(tagName);
    for (const [key, value] of Object.entries(attributes)) {
      if (value !== undefined && value !== null) {
        element.setAttribute(key, value);
      }
    }
    document.head.appendChild(element);
    return;
  }

  for (const [key, value] of Object.entries(attributes)) {
    if (value !== undefined && value !== null && element.getAttribute(key) !== value) {
      element.setAttribute(key, value);
    }
  }
}

function removeHeadElements(selector) {
  const existing = document.head.querySelectorAll(selector);
  for (let i = 0; i < existing.length; i += 1) {
    existing[i].parentNode?.removeChild(existing[i]);
  }
}

function resolveAbsoluteUrl(urlOrPath, fallbackPath) {
  if (!urlOrPath) {
    return `${SITE_URL}${normalizeSeoPath(fallbackPath)}`;
  }
  if (/^https?:\/\//i.test(urlOrPath)) {
    return urlOrPath;
  }
  return `${SITE_URL}${urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`}`;
}

/**
 * Custom hook to dynamically synchronize document title, canonical URL, robots directives,
 * and social (Open Graph + Twitter) metadata during SPA navigation.
 *
 * Supports both:
 * - usePageSeo(title, description, options)
 * - usePageSeo({ title, description, ...options })
 */
export function usePageSeo(titleOrConfig, descriptionArg, optionsArg = {}) {
  const isConfigObject =
    typeof titleOrConfig === 'object' && titleOrConfig !== null;

  const config = isConfigObject
    ? titleOrConfig
    : {
        title: titleOrConfig,
        description: descriptionArg,
        ...optionsArg,
      };

  const {
    title,
    description,
    canonical,
    robots,
    ogTitle,
    ogDescription,
    ogUrl,
    ogImage,
    ogImageWidth,
    ogImageHeight,
    ogImageAlt,
    twitterCard,
    twitterTitle,
    twitterDescription,
    twitterImage,
    breadcrumbs,
  } = config;

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const currentPathname =
      typeof window !== 'undefined' ? window.location.pathname : '/';
    const normalizedPath = normalizeSeoPath(currentPathname);
    const isPrivate = isPrivateOrNonIndexablePath(normalizedPath);

    // 1. <title> (single brand instance guaranteed)
    const finalTitle = buildPageTitle(title);
    if (document.title !== finalTitle) {
      document.title = finalTitle;
    }

    // 2. <meta name="description">
    const finalDescription = description || '';
    if (finalDescription) {
      upsertHeadElement('meta[name="description"]', 'meta', {
        name: 'description',
        content: finalDescription,
      });
    }

    // 3. <meta name="robots"> (enforces non-indexable on private/auth routes)
    const finalRobots = isPrivate ? 'noindex, nofollow' : robots || 'index, follow';
    upsertHeadElement('meta[name="robots"]', 'meta', {
      name: 'robots',
      content: finalRobots,
    });

    // 4. <link rel="canonical">
    let resolvedCanonical = null;
    if (canonical === null || (isPrivate && canonical === undefined)) {
      removeHeadElements('link[rel="canonical"]');
    } else {
      resolvedCanonical = resolveAbsoluteUrl(canonical, normalizedPath);
      upsertHeadElement('link[rel="canonical"]', 'link', {
        rel: 'canonical',
        href: resolvedCanonical,
      });
    }

    // 5-11. Open Graph tags
    const finalOgTitle = ogTitle ? buildPageTitle(ogTitle) : finalTitle;
    const finalOgDescription = ogDescription || finalDescription;
    const finalOgUrl =
      ogUrl === null
        ? null
        : resolveAbsoluteUrl(ogUrl || resolvedCanonical, normalizedPath);
    const finalOgImage = resolveAbsoluteUrl(ogImage || DEFAULT_OG_IMAGE, '/');

    upsertHeadElement('meta[property="og:title"]', 'meta', {
      property: 'og:title',
      content: finalOgTitle,
    });
    if (finalOgDescription) {
      upsertHeadElement('meta[property="og:description"]', 'meta', {
        property: 'og:description',
        content: finalOgDescription,
      });
    }
    if (finalOgUrl) {
      upsertHeadElement('meta[property="og:url"]', 'meta', {
        property: 'og:url',
        content: finalOgUrl,
      });
    } else {
      removeHeadElements('meta[property="og:url"]');
    }
    upsertHeadElement('meta[property="og:image"]', 'meta', {
      property: 'og:image',
      content: finalOgImage,
    });
    upsertHeadElement('meta[property="og:image:width"]', 'meta', {
      property: 'og:image:width',
      content: ogImageWidth || DEFAULT_OG_IMAGE_WIDTH,
    });
    upsertHeadElement('meta[property="og:image:height"]', 'meta', {
      property: 'og:image:height',
      content: ogImageHeight || DEFAULT_OG_IMAGE_HEIGHT,
    });
    upsertHeadElement('meta[property="og:image:alt"]', 'meta', {
      property: 'og:image:alt',
      content: ogImageAlt || DEFAULT_OG_IMAGE_ALT,
    });

    // 12-15. Twitter Card tags
    const finalTwitterCard = twitterCard || DEFAULT_TWITTER_CARD;
    const finalTwitterTitle = twitterTitle
      ? buildPageTitle(twitterTitle)
      : finalTitle;
    const finalTwitterDescription = twitterDescription || finalDescription;
    const finalTwitterImage = resolveAbsoluteUrl(
      twitterImage || ogImage || DEFAULT_OG_IMAGE,
      '/'
    );

    upsertHeadElement('meta[name="twitter:card"]', 'meta', {
      name: 'twitter:card',
      content: finalTwitterCard,
    });
    upsertHeadElement('meta[name="twitter:title"]', 'meta', {
      name: 'twitter:title',
      content: finalTwitterTitle,
    });
    if (finalTwitterDescription) {
      upsertHeadElement('meta[name="twitter:description"]', 'meta', {
        name: 'twitter:description',
        content: finalTwitterDescription,
      });
    }
    upsertHeadElement('meta[name="twitter:image"]', 'meta', {
      name: 'twitter:image',
      content: finalTwitterImage,
    });

    // 16. BreadcrumbList JSON-LD structured data when defined for the route
    const breadcrumbSchema = buildBreadcrumbJsonLd(breadcrumbs);
    if (breadcrumbSchema) {
      let scriptEl = document.head.querySelector('script#seo-breadcrumb-jsonld');
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = 'seo-breadcrumb-jsonld';
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(breadcrumbSchema);
    } else {
      removeHeadElements('script#seo-breadcrumb-jsonld');
    }
  }, [
    title,
    description,
    canonical,
    robots,
    ogTitle,
    ogDescription,
    ogUrl,
    ogImage,
    ogImageWidth,
    ogImageHeight,
    ogImageAlt,
    twitterCard,
    twitterTitle,
    twitterDescription,
    twitterImage,
    breadcrumbs,
  ]);
}

export default usePageSeo;

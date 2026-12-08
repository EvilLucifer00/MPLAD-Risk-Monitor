import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { queryClient } from './queryClient';
import {
  ROUTE_METADATA,
  normalizeSeoPath,
  isPrivateOrNonIndexablePath,
} from './seo/routeMetadata';
import './index.css';
import App, { AppProviders } from './App.jsx';

const rootElement = document.getElementById('root');
const ssrRoute = rootElement?.getAttribute('data-ssr-route');
const currentRoute = normalizeSeoPath(window.location.pathname);

const isMatchingPublicPrerender =
  Boolean(ssrRoute) &&
  ssrRoute !== '__404__' &&
  normalizeSeoPath(ssrRoute) === currentRoute;

const isMatchingNotFoundPrerender =
  ssrRoute === '__404__' &&
  !ROUTE_METADATA[currentRoute] &&
  !isPrivateOrNonIndexablePath(currentRoute);

const canHydrate =
  Boolean(rootElement) &&
  rootElement.children.length > 0 &&
  (isMatchingPublicPrerender || isMatchingNotFoundPrerender);

const appTree = (
  <StrictMode>
    <AppProviders client={queryClient}>
      <App />
    </AppProviders>
  </StrictMode>
);

if (canHydrate) {
  hydrateRoot(rootElement, appTree);
} else {
  if (rootElement && rootElement.hasChildNodes()) {
    rootElement.removeAttribute('data-ssr-route');
    rootElement.replaceChildren();
  }
  createRoot(rootElement).render(appTree);
}

// One-time targeted migration for the retired /sw.js worker and legacy MPLADS caches
if (typeof window !== 'undefined') {
  try {
    const MIGRATION_KEY = 'mplads_legacy_cleanup_v1';
    if (!window.localStorage.getItem(MIGRATION_KEY)) {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker
          .getRegistrations()
          .then((registrations) => {
            for (const registration of registrations) {
              const scriptUrl =
                registration.active?.scriptURL ||
                registration.waiting?.scriptURL ||
                registration.installing?.scriptURL ||
                '';
              if (scriptUrl.endsWith('/sw.js')) {
                registration.unregister().catch(() => {});
              }
            }
          })
          .catch(() => {});
      }
      if ('caches' in window) {
        caches
          .keys()
          .then((keys) => {
            for (const key of keys) {
              if (key === 'mplads-shell-v1' || key.startsWith('mplads_geo_cache')) {
                caches.delete(key).catch(() => {});
              }
            }
          })
          .catch(() => {});
      }
      try {
        window.sessionStorage.removeItem('mplads_query_cache');
        window.sessionStorage.removeItem('mplads_cached_routes');
      } catch {}
      window.localStorage.setItem(MIGRATION_KEY, '1');
    }
  } catch {}
}

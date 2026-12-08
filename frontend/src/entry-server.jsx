import React, { StrictMode } from 'react';
import { Writable } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { QueryClient } from '@tanstack/react-query';
import { AppProviders, AppShell } from './App.jsx';

/**
 * Renders the full React application tree for a public route to static HTML.
 * Waits for all Suspense boundaries and lazy-loaded route/section components to resolve
 * via `onAllReady` so the generated HTML contains real page markup, not loading placeholders.
 */
export async function renderRouteToHtml(url) {
  const ssrQueryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  try {
    return await new Promise((resolve, reject) => {
      const chunks = [];
      const writable = new Writable({
        write(chunk, _encoding, callback) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          callback();
        },
      });

      writable.on('finish', () => {
        resolve(Buffer.concat(chunks).toString('utf8'));
      });
      writable.on('error', reject);

      let didError = false;
      const { pipe } = renderToPipeableStream(
        <StrictMode>
          <AppProviders client={ssrQueryClient}>
            <StaticRouter location={url}>
              <AppShell />
            </StaticRouter>
          </AppProviders>
        </StrictMode>,
        {
          onAllReady() {
            if (didError) return;
            pipe(writable);
          },
          onShellError(err) {
            didError = true;
            reject(err);
          },
          onError(err) {
            didError = true;
            console.error(`[SSR Error] Route ${url}:`, err);
          },
        }
      );
    });
  } finally {
    ssrQueryClient.clear();
  }
}

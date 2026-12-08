import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  server: {
    headers: {
      Link: '</.well-known/ai-catalog.json>; rel="ai-catalog", </.well-known/ard.json>; rel="ard"',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  },
  preview: {
    headers: {
      Link: '</.well-known/ai-catalog.json>; rel="ai-catalog", </.well-known/ard.json>; rel="ard"',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  },
  build: isSsrBuild
    ? {}
    : {
        rollupOptions: {
          output: {
            codeSplitting: {
              groups: [
                {
                  name: 'vendor-react',
                  test: /[\\/]node_modules[\\/](react|react-dom|scheduler|react-is)[\\/]/,
                  priority: 30,
                },
                {
                  name: 'vendor-router',
                  test: /[\\/]node_modules[\\/](react-router|@remix-run)/,
                  priority: 20,
                },
                {
                  name: 'vendor-state',
                  test: /[\\/]node_modules[\\/](zustand|@tanstack[\\/]react-query)/,
                  priority: 20,
                },
                {
                  name: 'vendor-charts',
                  test: /[\\/]node_modules[\\/](recharts|d3-|victory-vendor)/,
                  priority: 10,
                },
                {
                  name: 'vendor-maps',
                  test: /[\\/]node_modules[\\/](leaflet|react-leaflet|@react-leaflet)/,
                  priority: 10,
                },
                {
                  name: 'vendor-motion',
                  test: /[\\/]node_modules[\\/]framer-motion[\\/]/,
                  priority: 10,
                },
                {
                  name: 'vendor-icons',
                  test: /[\\/]node_modules[\\/]react-icons[\\/]/,
                  priority: 10,
                },
              ],
            },
          },
        },
      },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
}));

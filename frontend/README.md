# 💻 MPLADS Risk Monitor — Frontend Application

> **SSR-Prerendered Public Observatory & Portal Web Application for the Member of Parliament Local Area Development Scheme (MPLADS)**  
> *Built with React 19, Vite 8 (Rolldown), Tailwind CSS 4, TanStack Query 5, Leaflet, and Zustand — independent Smart India Hackathon 2026 prototype.*

---

## 🌟 Overview

The `frontend` package serves a build-time SSR prerendered public transparency website paired with two lazy-loaded administrative workflows for public works governance:

1. **Public Observatory & Transparency Pages (`/`, `/about`, `/data-sources`, `/methodology`)**:
   - Interactive 543-constituency India GIS choropleth map (`RiskMap.jsx`) + paginated, keyboard-accessible directory table (`AccessibleConstituencyList.jsx`) with search, state, and 5-tier 0–100 risk filtering (`Very Low <20`, `Low 20–39`, `Moderate 40–59`, `High 60–79`, `Critical 80–100`, `No Data`).
   - Dedicated public documentation covering SIH prototype context, official MoSPI/OGD reference portals, synthetic baseline disclosures, worked scoring formulas, `BreadcrumbList` JSON-LD, XML `sitemap.xml`, `robots.txt`, `llms.txt` / `llms-full.txt`, and `.well-known/` Agent Discovery manifests.

2. **Member of Parliament (MP) Portal (`/mp/*`)**:
   - Real-time financial entitlement counters (₹5.00 Cr Entitlement, Amount Sanctioned, Amount Utilized, Unspent Balance).
   - Multi-step project proposal submission form (`/mp/submit`) with instant INR/Lakhs/Crores unit conversion, coordinate selection, and Cloudinary PDF/image uploading (`utils/imageCompressor.js`).
   - High-performance virtualized portfolio directory (`/mp/projects`) using `@tanstack/react-virtual` supporting search, status filters, and risk badges.
   - Sector-wise expenditure breakdowns and monthly burn-rate analytics (`/mp/reports`) rendered with Recharts.
   - Centralized document repository (`/mp/documents`) for Administrative Sanctions, Work Orders, and Utilization Certificates.

3. **District Authority (DA) Portal (`/da/*`)**:
   - District Magistrate command dashboard (`/da`) displaying monitored constituencies, pending reviews, and risk radar.
   - Priority review queue (`/da/review`) triaging proposals by composite ML risk score with itemized factor breakdown cards, DPR attachments, and sanction/rejection action modals.
   - Vendor Watchlist (`/da/vendors`) auditing contractor saturation, cartel rings, and blacklisted entities.
   - Implementing Agency Directory (`/da/agencies`) tracking operational bandwidth and backlogs across PWD, RDD, CPWD, etc.

4. **Floating AI Assistant Widget (`AiAssistantWidget.jsx`)**:
   - Embedded Self-RAG assistant delivering real-time answers grounded in public MoSPI statutory guidelines via Server-Sent Events (SSE), routed through `/api/rag/:path*` in production to prevent mixed-content errors.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | **React 19.2** | Concurrent rendering, `hydrateRoot` / `createRoot`, and responsive portal UIs. |
| **Build Tool** | **Vite 8.2 (Rolldown)** | HMR dev server, route-based code splitting, manual vendor chunking, and SSR prerendering (`scripts/prerender.js`). |
| **Styling & Motion** | **Tailwind CSS 4.3 & Framer Motion 14** | Utility-first styling (`@tailwindcss/vite`), responsive `<picture>` LCP delivery, and `<MotionConfig reducedMotion="user">`. |
| **Routing & SEO** | **React Router DOM 7.18** | Persistent portal layouts (`MpLayout.jsx`, `DaLayout.jsx`), `routeMetadata.js`, `usePageSeo.js`, and `BreadcrumbList` schema. |
| **Server State** | **TanStack Query 5.105** | Strict in-memory caching (`constants/cacheConfig.js`), request deduplication, and background revalidation on reconnect. |
| **Client State** | **Zustand 5.0** | Lightweight synchronous auth state (`useAuthStore.js`), multi-tab sync (`portalSync.js`), and UI drawer controls. |
| **Virtualization** | **@tanstack/react-virtual 3.14** | Virtualized row rendering for large constituency project tables. |
| **GIS Mapping** | **Leaflet 1.9 & React-Leaflet 5.0** | Topology-optimized 543-seat GeoJSON choropleth (`scripts/optimize-geojson.mjs`, `2.71 MB -> 1.99 MB` raw / `319 KB` brotli), safe DOM tooltips, and accessible directory mode. |
| **Charts & Assets** | **Recharts 3.10 & Sharp 0.35** | Financial/sector analytics charts and `1200x630` PNG social preview (`public/images/og-preview.png`). |
| **Testing & A11y** | **Vitest 5.1, Oxlint 1.79 & Puppeteer + axe-core** | 10 unit/GeoJSON/SEO/map suites (`53` tests), Rust linting, and headless Chrome WCAG 2.0/2.1/2.2 A/AA browser auditing. |

---

## 📡 Architecture, Caching & Vercel Edge Routing

1. **Build-Time React SSR Prerendering (`scripts/prerender.js`)**:
   - Pre-renders real React components via `src/entry-server.jsx` into static HTML for `/`, `/about`, `/data-sources`, `/methodology`, and `404.html`, and generates `sitemap.xml`.
   - `main.jsx` uses `hydrateRoot` on prerendered routes, switches cleanly to `createRoot` for CSR portals (`/login`, `/mp/*`, `/da/*`), and executes a targeted one-time cleanup of legacy service workers (`/sw.js`).
2. **Strict In-Memory Query Caching (`constants/cacheConfig.js`)**:
   - Protected project and financial data remain strictly in memory (zero `localStorage` or `IndexedDB` query persistence) with tiered `staleTime` windows (`6h` reference, `1h` GeoJSON boundaries, `30s–60s` financial/list queries) and `QueryStatusBanner.jsx` offline indicators.
3. **Vercel Rewrites, 404 Handling & Headers (`vercel.json`)**:
   - Rewrites `/api/rag/:path*` to the RAG backend (`Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`) and explicitly rewrites `/login`, `/mp/*`, and `/da/*` (`private, no-cache, must-revalidate`, `X-Robots-Tag: noindex, nofollow`) so unknown paths return genuine HTTP `404` responses via `404.html`.
   - Applies immutable `1y` caching to hashed `/assets/*` and `stale-while-revalidate` caching to `/data/*`, `/images/*`, and `/fonts/*`.

---

## ♿ Accessibility (WCAG 2.2 AA & Reduced Motion)

- **Keyboard & Focus Management**: Skip-to-content bypass links, full keyboard listbox navigation on `/login`, hardened `useDialogA11y.js` focus trap + Escape handling, and accessible `Inspect` directory table fallback alongside the visual map.
- **Color Contrast & Non-Color Labels**: Verified `>= 4.5:1` contrast across cards, badges, form controls, and explicit risk labels (`0–19 Very Low` through `80–100 Critical`) without relying on color alone.
- **Reduced Motion**: Honors OS `prefers-reduced-motion: reduce` in CSS animations, `Reveal.jsx`, `AnimatedCounter.jsx`, `KeyFeaturesSection.jsx`, `RiskMap.jsx`, and Framer Motion.
- **Browser Audit (`npm run lint:a11y`)**: Launches Puppeteer against the built `dist/` bundle with `axe-core` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`), passing Desktop (`1280x800`) and Mobile (`390x844`) checks on `/`, `/about`, `/data-sources`, `/methodology`, and `/login` with **0 violations and 0 horizontal overflow** *(authenticated `/mp/*` and `/da/*` dashboards require live backend auth)*.

---

## 🚦 Available Scripts

In the `frontend` directory, you can run:

```bash
# Start Vite development server at http://localhost:5173
npm run dev

# Run Vitest unit, GeoJSON, SEO, dialog a11y, and map interaction suites (53 tests)
npm test

# Build optimized production bundle, run React SSR prerendering, and generate sitemap.xml
npm run build

# Preview production build locally
npm run preview

# Run Oxlint high-speed static code analysis
npm run lint

# Run browser-based Puppeteer + axe-core WCAG accessibility audit on built dist/ pages
npm run lint:a11y
```

---

## 🔗 Architecture & Backend Integration

For complete system architecture, ML anomaly detection engines (Isolation Forest, Meta Prophet, SBERT, and XGBoost with TreeSHAP), Self-RAG statutory reasoning, and database schema, please refer to the primary repository documentation:

👉 **[Root Architecture & Project README](../README.md)**

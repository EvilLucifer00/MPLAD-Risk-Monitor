# MPLADS Risk Monitor

> An AI-driven surveillance, fraud detection, and public expenditure auditing platform designed for the **Member of Parliament Local Area Development Scheme (MPLADS)** under the Ministry of Statistics and Programme Implementation (MoSPI), Government of India.
> 
> *Developed as an engineering prototype for the Smart India Hackathon (SIH 2026).*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Frontend](https://img.shields.io/badge/Frontend-React_19_|_Vite_8_|_Tailwind_4-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Backend](https://img.shields.io/badge/Backend-FastAPI_0.115-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.11.11-3776AB?logo=python&logoColor=white)](https://python.org)
[![Database](https://img.shields.io/badge/Database-Supabase_|_PostgreSQL_17_|_Redis-336791?logo=postgresql&logoColor=white)](https://supabase.com)
[![Machine Learning](https://img.shields.io/badge/ML-XGBoost_|_Isolation_Forest_|_Prophet_|_SBERT-FF6600)](https://xgboost.readthedocs.io/)
[![Self-RAG](https://img.shields.io/badge/Self--RAG-LangGraph_|_ChromaDB_|_Gemini_&_Groq-7C3AED)](https://langchain-ai.github.io/langgraph/)
[![Accessibility](https://img.shields.io/badge/Accessibility-WCAG_2.2_AA_Verified-059669)](https://www.w3.org/WAI/standards-guidelines/wcag/)
[![Status](https://img.shields.io/badge/Project_Status-Working_MVP_Prototype-orange)](https://mplad-risk-monitor.vercel.app/)

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Understanding MPLADS: Domain & Governance Context](#2-understanding-mplads-domain--governance-context)
   - [Scheme Overview & Statutory Rules](#scheme-overview--statutory-rules)
   - [Administrative Roles & Lifecycle](#administrative-roles--lifecycle)
   - [Systemic Risk Vectors in Public Works](#systemic-risk-vectors-in-public-works)
3. [System Architecture & Workflow Integration](#3-system-architecture--workflow-integration)
   - [Component Collaboration Model](#component-collaboration-model)
   - [End-to-End Proposal Lifecycle Sequence](#end-to-end-proposal-lifecycle-sequence)
4. [Machine Learning Anomaly Detection Ensemble](#4-machine-learning-anomaly-detection-ensemble)
   - [Engine 1: Cost Anomaly & Rate Inflation Detector](#engine-1-cost-anomaly--rate-inflation-detector)
   - [Engine 2: Vendor Collusion & Cartel Network Detector](#engine-2-vendor-collusion--cartel-network-detector)
   - [Engine 3: Fund Utilization & Delay Forecaster](#engine-3-fund-utilization--delay-forecaster)
   - [Engine 4: Duplicate & Ghost Work Detector](#engine-4-duplicate--ghost-work-detector)
   - [Composite Risk Meta-Model & TreeSHAP Explainability](#composite-risk-meta-model--treeshap-explainability)
5. [Self-RAG Statutory Compliance Assistant](#5-self-rag-statutory-compliance-assistant)
6. [Frontend Engineering & Portals](#6-frontend-engineering--portals)
   - [Public Observatory, SSR Prerendering & SEO](#public-observatory-ssr-prerendering--seo)
   - [Member of Parliament (MP) Portal](#member-of-parliament-mp-portal)
   - [District Authority (DA) Portal](#district-authority-da-portal)
   - [In-Memory Caching, Network Resilience & Edge Routing](#in-memory-caching-network-resilience--edge-routing)
   - [Accessibility (WCAG 2.2 AA & Reduced Motion)](#accessibility-wcag-22-aa--reduced-motion)
7. [Backend Architecture & Data Schema](#7-backend-architecture--data-schema)
   - [Entity Relationship Diagram](#entity-relationship-diagram)
   - [Core REST & Streaming Endpoints](#core-rest--streaming-endpoints)
8. [Tracked Repository Structure](#8-tracked-repository-structure)
9. [Local Development & Environment Setup](#9-local-development--environment-setup)
10. [Verification, Testing & Code Quality](#10-verification-testing--code-quality)
11. [Planned Enhancements & Roadmap](#11-planned-enhancements--roadmap)
12. [Search Taxonomy & SEO Metadata](#12-search-taxonomy--seo-metadata)
13. [License & Disclaimers](#13-license--disclaimers)

---

## 1. Executive Summary

Under the **Member of Parliament Local Area Development Scheme (MPLADS)**, each Member of Parliament (MP) is allocated **₹5 Crore annually** by the Central Government to recommend capital works of developmental nature in their constituencies. Across 543 Lok Sabha and 245 Rajya Sabha MPs, this represents an annual outlay of nearly **₹4,000 Crore**.

Managing these funds across 700+ district administrations has historically encountered systemic bottlenecks: paper-heavy application tracking, fund underutilization leading to lapse risks, non-standard rate estimates, duplicate sanctions under different scheme heads, and tender monopolization by local contractor rings.

**MPLADS Risk Monitor** provides a unified digital governance platform connecting Members of Parliament, District Magistrates, and citizen observers:
- **For MPs**: Real-time entitlement and expenditure balance monitoring, digital proposal submission with automated rate validation, and early notifications on unspent funds.
- **For District Authorities (DMs/Collectors)**: An automated review queue triaged by a 4-engine machine learning risk score, itemized anomaly explanations, vendor concentration tracking, and district-wide GIS risk maps.
- **For Compliance**: An integrated **Self-RAG** assistant citing official MoSPI guidelines in real time.

---

## 2. Understanding MPLADS: Domain & Governance Context

### Scheme Overview & Statutory Rules
The MPLAD Scheme was instituted in December 1993 and is administered by the **Ministry of Statistics and Programme Implementation (MoSPI)**.

- **Entitlement**: ₹5 Crore per annum allocated in two equal installments of ₹2.5 Crore to the designated Nodal District Authority.
- **Jurisdiction of Recommendations**:
  - **Lok Sabha MPs**: Recommend works strictly within their elected Parliamentary Constituency.
  - **Rajya Sabha MPs**: Recommend works within their elected State across one or more districts.
  - **Nominated MPs**: Can recommend eligible works in any State or Union Territory across India.
- **Statutory Quotas**: Under official MoSPI guidelines, MPs must allocate at least **15%** of their annual entitlement for areas inhabited by Scheduled Caste (SC) populations and **7.5%** for Scheduled Tribe (ST) populations.

### Administrative Roles & Lifecycle

```mermaid
flowchart LR
    MP["Member of Parliament<br/>(Recommending Body)"] -- "1. Recommends Works" --> DA["District Authority<br/>(DM / Collector)"]
    DA -- "2. Scrutinizes & Sanctions" --> IA["Implementing Agency<br/>(PWD, RDD, CPWD)"]
    IA -- "3. Tenders & Awards" --> V["Contractors / Vendors"]
    V -- "4. Physical Execution & DPR" --> IA
    IA -- "5. Utilization Certificates (UC)" --> DA
    DA -- "6. Milestone Fund Release" --> IA
```

1. **Recommending Authority (MP)**: Recommends durable community assets (e.g., drinking water installations, primary health centers, rural roads, smart classrooms). *Note: MPs cannot sanction funds or appoint contractors directly.*
2. **Sanctioning & Administrative Authority (District Collector/DM)**: Verifies work eligibility against the MoSPI negative list, assesses technical and financial estimates, sanctions funds, and designates an Implementing Agency.
3. **Execution Body (Implementing Agency)**: Public bodies (e.g., PWD, Rural Development Department, CPWD) that float tenders, award contracts, and oversee construction.
4. **Disbursement & Accounting**: Funds are released by the District Authority in tranches conditional on physical verification and formal **Utilization Certificates (UCs)**.

### Systemic Risk Vectors in Public Works

| Governance Challenge | Operational Reality | Platform Mitigation |
| :--- | :--- | :--- |
| **Cost Padding & Inflation** | Estimates quoted 30%–70% higher than local Schedule of Rates (SoR). | **Engine 1** detects unit cost deviations using `StandardScaler` + Isolation Forest. |
| **Vendor Collusion & Cartels** | Contractor rings using shell entities and shared districts to capture tenders. | **Engine 2** maps bipartite vendor–agency networks with Louvain communities and HHI capture scores. |
| **Execution Delay & Fund Lapsing** | Slow drawdown stalls projects before fiscal surrender deadlines. | **Engine 3** forecasts monthly expenditure velocity using Meta Prophet with 95% confidence intervals. |
| **Duplicate / Ghost Infrastructure** | Similar works funded multiple times across schemes at overlapping sites. | **Engine 4** detects text overlap (SBERT), spatial proximity (BallTree + DBSCAN), and cost/date matches. |
| **Statutory Non-Compliance** | Accidental recommendation of ineligible assets outside MoSPI norms. | **Self-RAG Assistant** checks MoSPI guidelines and live project records with grounded citations. |

---

## 3. System Architecture & Workflow Integration

The platform separates presentation (`frontend/`), transactional API + queue worker (`backend/`), anomaly scoring (`ML model/`), and statutory Q&A (`rag/`):

```mermaid
flowchart TB
    subgraph Client ["frontend/ — Client Layer (React 19 + SSR Public Routes)"]
        Public_Site["Public Observatory (/, /about, /data-sources, /methodology)"]
        MP_Portal["MP Portal (/mp/*)"]
        DA_Portal["District Authority Portal (/da/*)"]
        GIS_Map["GIS Choropleth + Accessible Directory (Leaflet)"]
        RAG_Widget["AI Assistant Widget (SSE via /api/rag Proxy)"]
    end

    subgraph API_Gateway ["backend/ — Core Gateway & Async Worker (FastAPI + Redis Streams)"]
        Middleware["Timing Telemetry (X-Process-Time-Ms, X-Request-ID) & JWT Auth"]
        Controllers["Routers: user, dashboard, projects, document, reports, notification"]
        Worker["Redis Streams Worker (jobs:queue / job-workers)"]
    end

    subgraph Intelligence ["ML model/ & rag/ — Intelligence Services"]
        ML_Service["ML Microservice (/ml/work/predict)<br/>4-Engine Ensemble + XGBoost + TreeSHAP"]
        SelfRAG_Engine["Self-RAG v2 (/api/chat/stream)<br/>14-Node LangGraph + Guardrails + Gemini/Groq"]
    end

    subgraph Persistence ["Data & Asset Stores"]
        DB[("Supabase PostgreSQL<br/>Projects, Cost, Risk, Events & Notifications")]
        Cloudinary[("Cloudinary Vault<br/>Proposal PDFs & Evidence")]
        Redis[("Redis<br/>Async Job Streams")]
        RAG_Stores[("ChromaDB + PostgreSQL 17<br/>Vector Chunks, tsvector & Semantic Cache")]
    end

    Client <-->|REST| API_Gateway
    Client <-->|SSE Stream & REST| SelfRAG_Engine
    API_Gateway <--> Persistence
    API_Gateway -->|Enqueue Scoring Job| Redis
    Redis --> Worker
    Worker --> DB
    ML_Service -.->|Standalone Batch & API Scoring| API_Gateway
    SelfRAG_Engine <--> RAG_Stores
    SelfRAG_Engine -->|Read-Only Auth Lookup| DB
```

### Component Collaboration Model
- **`frontend/` (React 19, Vite 8 / Rolldown, Tailwind CSS 4)**: Serves build-time SSR prerendered public routes (`entry-server.jsx`, `scripts/prerender.js`) with conditional `hydrateRoot`, lazy-loads `/mp/*` and `/da/*` shells plus Leaflet maps, caches queries strictly in memory with TanStack Query 5, and proxies `/api/rag/:path*` via Vercel rewrites.
- **`backend/` (FastAPI 0.115, Python 3.11+)**: Authenticates MP/DM users via HS256 JWT, tracks request timing and IDs in middleware, enriches queries in parallel (`ThreadPoolExecutor`), uploads multipart DPR attachments to Cloudinary, and pushes risk-scoring jobs onto Redis Streams (`jobs:queue`) consumed by `services/worker/worker.py`. *(Note: the inline worker currently calls a random placeholder scorer in `backend/ml_model/service/risk_service.py` while full inference lives in `ML model/`.)*
- **`ML model/` (FastAPI + Scikit-Learn + XGBoost + SHAP)**: Exposes `POST /ml/work/predict` and a CLI pipeline (`final_pipeline/src/run_pipeline.py`) that executes 4 specialized anomaly engines and combines them via an isotonic-calibrated XGBoost + TreeSHAP meta-model.
- **`rag/` (FastAPI + LangGraph 0.2 + ChromaDB + PostgreSQL 17)**: Runs a 14-node Self-RAG pipeline (`rag/backend/graph/workflow.py`) combining hybrid Chroma/tsvector retrieval, cross-encoder reranking, dual-provider LLM routing (Gemini + Groq), input/output guardrails, semantic caching, and dual-mode JWT project lookup.

---

### End-to-End Proposal Lifecycle Sequence

```mermaid
sequenceDiagram
    autonumber
    actor MP as Member of Parliament
    participant FE as React 19 Frontend
    participant API as FastAPI Backend
    participant Store as Cloudinary & Supabase
    participant Queue as Redis Worker / ML Ensemble
    actor DM as District Magistrate

    MP->>FE: Submits proposal (Title, Category, Cost, Agency, Description, DPR)
    FE->>API: POST /projects/submit (Multipart FormData + Bearer JWT)
    API->>API: Validate MP JWT Claims & Payload
    API->>Store: Upload DPR attachments to Cloudinary & write mplads_documents
    API->>Store: INSERT mplads_cost_details & mplads_new_projects (PENDING_REVIEW)
    API->>Queue: Enqueue job onto Redis Stream (jobs:queue)
    API->>Store: Record mplads_project_events & dispatch mplads_notifications
    API-->>FE: Return Created Project Entity
    Queue-->>Store: Persist computed risk score in mplads_risk_scores & link risk_id

    Note over API,DM: Parallel Enrichment Feeds District Overview & Portfolio Tables

    DM->>FE: Opens /da/review or /da/mps
    FE->>API: GET /projects/district/overview or GET /projects/district/all
    API->>Store: Parallel ThreadPoolExecutor fetch (risk, cost, vendor)
    API-->>FE: Enriched district proposals with risk scores & factor summaries
    DM->>FE: Inspects full project card
    FE->>API: GET /projects/{project_id}
    API-->>FE: Detailed project view, DPR links & risk factors
```

---

## 4. Machine Learning Anomaly Detection Ensemble

Located in `ML model/`, the scoring pipeline avoids black-box decisions by computing domain-specific risk signals across **4 independent engines** (`final_pipeline/src/run_pipeline.py`), aggregating them at the MP/work level, and scoring via a calibrated **XGBoost + TreeSHAP** meta-model.

```mermaid
flowchart TD
    Payload["Structured Input JSON / CSV<br/>(works + expenditures + vendor_registry.csv)"] --> Step0["Feature Engineering & Enrichment"]

    Step0 --> E1 & E2 & E3 & E4

    subgraph Detectors ["4 Base Anomaly & Risk Engines"]
        E1["<b>Engine 1: Cost Anomaly</b><br/>cost_anomaly_detector.py<br/>StandardScaler + Isolation Forest (100 trees)"]
        E2["<b>Engine 2: Vendor Collusion</b><br/>vendor_collusion_network_detector.py<br/>NetworkX Bipartite Graph + Louvain + HHI"]
        E3["<b>Engine 3: Fund Utilization</b><br/>fund_utilization_forecaster.py<br/>Meta Prophet Monthly Forecast (95% CI)"]
        E4["<b>Engine 4: Duplicate / Ghost Work</b><br/>duplicate_ghost_work_detector.py<br/>SBERT + BallTree Haversine + DBSCAN"]
    end

    E1 & E2 & E3 & E4 --> Agg["build_features.py<br/>(mp_composite_features.csv)"]

    subgraph Meta ["Meta-Learner & Explainability"]
        XGB["<b>XGBoost + Isotonic Calibration</b><br/>Optuna (120 trials, PR-AUC) • 5x3 RepeatedStratifiedKFold"]
        SHAP["<b>TreeSHAP Explainer</b><br/>Top 3 Positive & Negative Risk Drivers"]
    end

    Agg --> XGB --> SHAP
    SHAP --> Score["<b>Calibrated Composite Probability (0.0 – 1.0)</b><br/>• Low: &lt; 0.25 • Medium: 0.25 – 0.50<br/>• High: 0.50 – 0.75 • Critical: ≥ 0.75"]
```

---

### Engine 1: Cost Anomaly & Rate Inflation Detector
- **Source**: `ML model/final_pipeline/src/cost_anomaly_detector.py`
- **Algorithm**: `StandardScaler` normalization paired with `IsolationForest(n_estimators=100, contamination=0.05, random_state=42)`.
- **Feature Vector**:
  $$\vec{X}_{cost} = \left[ \text{unit\_cost},\; \text{sor\_rate},\; \text{expected\_cost},\; \text{cost\_deviation\_pct} \right]$$
- **Role**: Flags proposals whose unit rates deviate sharply from regional Schedule of Rates (SoR) baselines.

---

### Engine 2: Vendor Collusion & Cartel Network Detector
- **Source**: `ML model/final_pipeline/src/vendor_collusion_network_detector.py`
- **Algorithm**: `NetworkX` bipartite tender–vendor–agency graph with **Louvain community detection** (`resolution=1.0`) and **Herfindahl–Hirschman Index (HHI)** channel concentration.
- **Composite Risk Weights**:
  - Market capture share (`0.40`), capital-to-contract volume ratio (`0.15`), shell-company flags (`0.15`), graph clustering coefficient (`0.10`), HHI channel concentration (`0.10`), within-community edge fraction (`0.05`), and registry blacklisting (`0.05`).

---

### Engine 3: Fund Utilization & Delay Forecaster
- **Source**: `ML model/final_pipeline/src/fund_utilization_forecaster.py`
- **Algorithm**: **Meta Prophet** time-series regression (`interval_width=0.95`, `min_periods_to_fit=6`, `forecast_horizon=3` months default) over monthly resampled fund expenditure streams.
- **Model Formulation**:
  $$y(t) = g(t) + s(t) + \epsilon_t$$
  - Tracks cumulative fund drawdown velocity ($g(t)$) and seasonal construction cycles ($s(t)$) to identify idle balances and year-end utilization stalls.

---

### Engine 4: Duplicate & Ghost Work Detector
- **Source**: `ML model/final_pipeline/src/duplicate_ghost_work_detector.py`
- **Algorithm**: Spatial–semantic clustering combining:
  1. **Geospatial Indexing**: `BallTree` with Haversine distance ($R = 6,371.0088\text{ km}$) across 4 precision tiers (`0.5 km`, `1.0 km`, `5.0 km`, `25.0 km`) and `DBSCAN` density clustering.
  2. **Semantic Embeddings**: **Sentence-BERT (`all-MiniLM-L6-v2`)** title/description cosine similarity.
  3. **Graph Clustering**: `scipy.sparse.csgraph.connected_components` resolving overlapping candidates into duplicate clusters.
- **Weighted Similarity Score**:
  $$\text{Score}_{dup} = 0.55 \cdot S_{semantic} + 0.20 \cdot \Delta_{cost} + 0.10 \cdot \Delta_{date} + 0.15 \cdot S_{geo}$$

---

### Composite Risk Meta-Model & TreeSHAP Explainability
- **Source**: `ML model/final_pipeline/src/composite_risk_model.py` & `ML model/routes/ml_route.py`
- **Architecture**: **XGBoost** tuned with **Optuna** (`120` trials maximizing `pr_auc`) under `5`-fold × `3`-repeat `RepeatedStratifiedKFold`, calibrated with `IsotonicRegression`, and threshold-optimized using Matthews Correlation Coefficient (MCC).
- **Explainability (`shap.TreeExplainer`)**: Extracts the top 3 positive and top 3 negative SHAP drivers ($\phi_i$) alongside drill-down work, vendor, and monthly expenditure details in `POST /ml/work/predict`.
- **Calibrated Risk Bands**: `Low` (`< 0.25`), `Medium` (`0.25 – < 0.50`), `High` (`0.50 – < 0.75`), `Critical` (`≥ 0.75`).

---

## 5. Self-RAG Statutory Compliance Assistant

- **Source**: `rag/backend/` (`graph/workflow.py`, `main.py`) & `frontend/src/components/shared/AiAssistantWidget.jsx`
- **Corpus**: Ingested MoSPI MPLADS guideline PDFs/documents stored in `rag/data/mplads_docs/` via hierarchical parent–child chunking (`rag/backend/ingestion/`).

```mermaid
flowchart TD
    Q["User Query"] --> IG["1. input_guardrails<br/>(Length ≤ 2000, PII & Prompt-Injection Filter)"]
    IG --> CL["2. cache_lookup<br/>(Semantic Cache ≥ 0.92 Cosine, 24h TTL)"]
    CL -- "Cache Hit" --> FA["11. final_answer"]
    CL -- "Cache Miss" --> QA["3. query_analysis<br/>(Intent + Dual-Mode Auth Check)"]
    QA --> MR["4. memory_retrieval<br/>(PostgreSQL STM + LTM)"]

    MR -- "Statutory / General Query" --> DR["5a. document_retrieval<br/>ChromaDB (all-MiniLM-L6-v2) + PostgreSQL tsvector<br/>RRF Fusion (k=60) + Cross-Encoder Rerank (Top 5)"]
    MR -- "MP / DM Project Query" --> PR["5b. project_data_retrieval<br/>(Read-Only Supabase Project & Risk Lookup)"]

    DR & PR --> RQ{"6. retrieval_quality_check"}
    RQ -- "Insufficient (≤ 2 retries)" --> RW["7. rewrite_query"] --> MR
    RQ -- "Sufficient" --> GEN["8. generate_answer<br/>(LLMRouter: Gemini / Groq Failover)"]

    GEN --> OG{"9. output_guardrails<br/>(Grounding ≥ 0.6 & Citations)"}
    OG -- "Low Grounding (≤ 1 retry)" --> RM["10. retrieve_more"] --> GEN
    OG -- "Verified" --> FA --> ME["12. memory_extraction"] --> CS["13. cache_store"] --> SSE["SSE Stream (/api/chat/stream)"]
```

- **Hybrid Retrieval & Reranking (`retrieval/hybrid.py`, `vectorstore/chroma_store.py`, `reranking/reranker.py`)**: Fuses dense **ChromaDB** (`all-MiniLM-L6-v2`, `384`-dim) similarity with **PostgreSQL** `tsvector` full-text search via Reciprocal Rank Fusion (`k = 60`, top-`20`), then reranks with `cross-encoder/ms-marco-MiniLM-L-6-v2` down to top-`5` passages.
- **Multi-Provider LLM Router (`llm/router.py`)**: Balances **Gemini** and **Groq** models under configurable `cost_optimized`, `quality_first`, or `latency_first` policies with automatic provider failover.
- **Dual-Mode Auth & Traffic Protection**: Anonymous visitors can query statutory MoSPI guidelines; authenticated MPs/DMs (via shared HS256 JWT) unlock live read-only Supabase project & risk lookups (`tools/project_lookup.py`). Inbound traffic is guarded by `RateLimitMiddleware` (`10 req/s`, `20` burst) and `ConcurrencyThrottleMiddleware` (`5` concurrent pipelines, `120s` timeout).

---

## 6. Frontend Engineering & Portals

The frontend is built using **React 19**, **Vite 8 (Rolldown)**, and **Tailwind CSS 4**, pairing build-time SSR prerendered public pages with lazy-loaded authenticated MP and DA application shells.

### Public Observatory, SSR Prerendering & SEO
- **Prerendered Informational Routes**: Build-time React SSR (`src/entry-server.jsx`, `scripts/prerender.js`) pre-renders `/`, `/about`, `/data-sources`, `/methodology`, and `404.html`, hydrated cleanly in `src/main.jsx` (`hydrateRoot` on prerendered routes, `createRoot` on SPA `/login`, `/mp/*`, `/da/*` routes).
- **Centralized Metadata & Schema**: `src/seo/routeMetadata.js` and `usePageSeo.js` manage per-route `<title>`, descriptions, canonicals, `robots` directives, `1200x630` OpenGraph social previews (`public/images/og-preview.png`), `BreadcrumbList` JSON-LD, XML `sitemap.xml`, `robots.txt`, and machine-readable specs (`llms.txt`, `llms-full.txt`, `.well-known/ai-catalog.json`, `.well-known/ard.json`).
- **Optimized GeoJSON & Interactive Map (`RiskMap.jsx`)**: Topology-preserving simplification (`scripts/optimize-geojson.mjs`) compresses the 543-constituency GeoJSON boundary dataset from `2.71 MB` (`166,568` vertices) to `1.99 MB` raw (`485.6 KB` gzip / `319.2 KB` brotli, `121,115` vertices), lazy-loaded on scroll/intersection with deterministic animation delays, safe DOM tooltips (`textContent`), and 5-tier 0–100 classification (`Very Low <20`, `Low 20–39`, `Moderate 40–59`, `High 60–79`, `Critical 80–100`, `No Data`).
- **Hero LCP Media**: Responsive `<picture>` element (`AVIF` -> `WebP` -> `JPG`) with explicit dimensions (`1200x526`) and `fetchPriority="high"` directly in prerendered HTML to avoid duplicate image downloads and CLS.

### Member of Parliament (MP) Portal
- **Dashboard (`/mp`)**: Displays entitlement counters (₹5.00 Cr Entitlement, Sanctioned, Utilized, Balance), monthly expenditure velocity charts, and recent recommendations.
- **Proposal Submission (`/mp/submit`)**: Multi-step recommendation form with category validation, instant INR/Lakhs/Crores unit converter, and Cloudinary PDF attachment uploader (with client-side `imageCompressor.js`).
- **Projects Directory (`/mp/projects`)**: Virtualized table (`@tanstack/react-virtual`) managing constituency works with real-time text search, status filters, and risk badges.
- **Financial Analytics (`/mp/reports`)**: Sector-wise expenditure breakdowns (Drinking Water, Sanitation, Education, Roads) rendered using Recharts.
- **Document Vault (`/mp/documents`)**: Repository of Administrative Sanctions, Work Orders, and Utilization Certificates.

### District Authority (DA) Portal
- **District Command Dashboard (`/da`)**: Macro view of all constituencies within the district, monitored MPs, and risk alerts.
- **Priority Review Queue (`/da/review`)**: Inbox triaging incoming proposals by composite risk score. Provides DMs with a one-click review card containing itemized detector insights, DPR attachments, and sanction/rejection action modals.
- **Interactive GIS Risk Map & Directory**: Leaflet choropleth map paired with a paginated (`8` rows/page), keyboard-operable table fallback (`AccessibleConstituencyList.jsx`).
- **Vendor Watchlist (`/da/vendors`)**: Audits vendor concentration across public agencies, highlighting blacklisted contractors or thin capitalizations.
- **Implementing Agency Directory (`/da/agencies`)**: Tracks project backlog and completion velocity across PWD, RDD, CPWD, etc.

---

### In-Memory Caching, Network Resilience & Edge Routing

```mermaid
stateDiagram-v2
    [*] --> Active: React Query In-Memory Cache Initialized
    Active --> Offline: Network Disconnect (navigator.onLine = false)
    state Offline {
        [*] --> BannerShown
        BannerShown: QueryStatusBanner indicates offline state
        BannerShown -->ServeInMemory: Serve cached in-memory queries safely (no localStorage PII)
    }
    Offline --> Active: Network Reconnected (window 'online' event)
```

- **Strict In-Memory Caching (`cacheConfig.js`)**: Protected portal data is kept strictly in memory (zero `localStorage` or `IndexedDB` query persistence) using tiered `staleTime` windows (`6h` reference data, `1h` GeoJSON boundaries, `30s–60s` financial/list queries); `main.jsx` also performs a one-time cleanup of legacy service workers (`/sw.js`).
- **Vercel Routing, Proxy & Cache Policies (`vercel.json`)**:
  - Proxies `/api/rag/:path*` to the RAG service to avoid HTTPS mixed-content blocks (`Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`).
  - Explicit SPA rewrites for `/login`, `/mp/*`, and `/da/*` (`private, no-cache, must-revalidate`, `X-Robots-Tag: noindex, nofollow`) so unknown paths serve `404.html` with genuine HTTP `404` status.
  - Immutable `1y` caching for hashed `/assets/*` and `stale-while-revalidate` caching for `/data/*`, `/images/*`, and `/fonts/*`.
- **In-Flight Request Deduplication (`mpladsApi.js`)**: Coalesces concurrent calls to identical endpoints cleanly without redundant network storms.

---

### Accessibility (WCAG 2.2 AA & Reduced Motion)
- **Visual Design & Contrast**: Incorporates accessible `4.5:1+` contrast across cards, badges, form controls, and non-color risk tier labels (`Very Low` through `Critical`).
- **Keyboard & Dialog Operability**: Native semantic landmarks (`<header>`, `<nav>`, `<main>`), Skip-to-content link, keyboard-accessible role dropdown on `/login`, searchable/paginated constituency directory table (`AccessibleConstituencyList.jsx`), and hardened `useDialogA11y` focus trap + Escape/focus restoration on modals and `AiAssistantWidget`.
- **Reduced Motion**: Honors OS `prefers-reduced-motion: reduce` across CSS animations (`index.css`), `Reveal.jsx`, `AnimatedCounter.jsx`, `KeyFeaturesSection.jsx`, and Framer Motion (`<MotionConfig reducedMotion="user">`).
- **Automated Browser Verification**: Audited with headless Chromium + `axe-core` (`npm run lint:a11y`) across desktop (`1280x800`), tablet (`768x1024`), and mobile (`390x844`) viewports with **0 WCAG 2.0/2.1/2.2 A/AA violations and 0 horizontal overflow** on public and login routes.

---

### Performance & Loading Orchestration
- **Coordinated Loading Screen (`PortalPageLoader`)**: Replaces jarring partial skeleton states and incorrect mock flashes with unified loading animations across `/mp` and `/da` dashboards until all primary queries (`/stats`, `/projects`, `/mps`, `/recommendations`) resolve concurrently.
- **Asynchronous Query Enrichment**: Optimized `/dashboard/details/mp` and `/dashboard/details/dm` using multi-worker backend parallelization (`ThreadPoolExecutor`), dropping District Action Log and MP Recent Projects table hydration time from >1000ms to ~190ms.
- **Streamlined Public Navigation**: Added repository link with GitHub SVG icon in the desktop header and mobile drawer; eliminated redundant filter controls by coupling filter state directly to the geospatial Leaflet GIS legend.

---

## 7. Backend Architecture & Data Schema

The primary API (`backend/`), standalone ML inference API (`ML model/`), and Self-RAG service (`rag/backend/`) are all built with **FastAPI** and **Pydantic**, backed by **Supabase PostgreSQL**, **Redis Streams**, **Cloudinary**, **ChromaDB**, and **PostgreSQL 17**.

### Entity Relationship Diagram (`backend/supabase_schema.sql`)

```mermaid
erDiagram
    MPLADS_DM ||--o{ MPLADS_MP : "supervises district MPs"
    MPLADS_DM ||--o{ MPLADS_NEW_PROJECTS : "oversees"
    MPLADS_MP ||--o{ MPLADS_NEW_PROJECTS : "recommends"
    MPLADS_VENDORS ||--o{ MPLADS_NEW_PROJECTS : "executes"
    MPLADS_COST_DETAILS ||--o| MPLADS_NEW_PROJECTS : "budgets"
    MPLADS_RISK_SCORES ||--o| MPLADS_NEW_PROJECTS : "scores"
    MPLADS_NEW_PROJECTS ||--o{ MPLADS_DOCUMENTS : "stores attachments"
    MPLADS_NEW_PROJECTS ||--o{ MPLADS_PROJECT_EVENTS : "records timeline"
    MPLADS_NEW_PROJECTS ||--o{ MPLADS_NOTIFICATIONS : "triggers alerts"

    MPLADS_DM {
        int id PK
        string dm_name
        string username UK
        string dist
        string state
    }

    MPLADS_MP {
        int id PK
        string mp_name
        string username UK
        string constituency
        string dist
        string house "Lok Sabha | Rajya Sabha"
        int dm_id FK
    }

    MPLADS_NEW_PROJECTS {
        int id PK
        int mp_id FK
        int dm_id FK
        string project_title
        string category
        string status "PENDING_REVIEW | APPROVED | IN_PROGRESS | COMPLETED | REJECTED"
        int vendor_id FK
        int cost_details_id FK
        int risk_id FK
        string risk_work_id
        float latitude
        float longitude
    }

    MPLADS_RISK_SCORES {
        int id PK
        string work_id "Queue correlation ID"
        float risk_score
        string risk_level "LOW | MODERATE | HIGH | CRITICAL"
        float cost_anomaly_risk
        float timeline_delay_risk
        float duplicate_work_risk
        float vendor_risk
        jsonb top_factors
    }

    MPLADS_COST_DETAILS {
        int id PK
        float estimated_cost
        float sanctioned_amount
        float utilized_amount
        float unspent_balance
    }

    MPLADS_VENDORS {
        int id PK
        string vendor_name
        string registration_number
        float global_risk_score
    }

    MPLADS_DOCUMENTS {
        int id PK
        int project_id FK
        string file_name
        string file_url
        string uploaded_by
    }

    MPLADS_PROJECT_EVENTS {
        int id PK
        int project_id FK
        string event_type
        string actor_role
        string new_status
    }

    MPLADS_NOTIFICATIONS {
        int id PK
        int project_id FK
        string notification_type
        string recipient_role
        boolean is_read
    }
```

---

### Core REST & Streaming Endpoints

| Service | Endpoint | Method | Auth / Role | Purpose |
| :--- | :--- | :---: | :---: | :--- |
| **Backend** | `/health` | `GET` | Public | API health probe. |
| **Backend** | `/user/auth/login`, `/user/create/mp`, `/user/create/dm` | `POST` | Public | Issues 24h HS256 Bearer JWT & registers MP/DM accounts. |
| **Backend** | `/user/auth/MP/me`, `/user/auth/DM/me` | `GET` | MP / DM | Returns current MP or DM profile & jurisdiction. |
| **Backend** | `/user/dm/all`, `/user/dm/{dist}` | `GET` | Public | Lists District Magistrates or filters by district. |
| **Backend** | `/dashboard/details/mp`, `/dashboard/details/dm` | `GET` | MP / DM | Aggregated entitlement, utilization, and risk summary stats. |
| **Backend** | `/projects/all` | `GET` | MP | Paginated constituency works with search, status & risk filters. |
| **Backend** | `/projects/submit` | `POST` | MP | Multipart proposal upload (Cloudinary DPRs + Redis job enqueue). |
| **Backend** | `/projects/district/overview`, `/projects/district/all` | `GET` | DM | District MP overview and single-round-trip all-projects feed. |
| **Backend** | `/projects/district/mp/{mp_id}`, `/projects/{project_id}` | `GET` | DM / Auth | MP-specific drill-down and full single-project risk inspection. |
| **Backend** | `/document/mp`, `/document/dm` | `GET` | MP / DM | Searchable & date-filtered DPR document vault. |
| **Backend** | `/reports/summary` | `GET` | MP | Financial & category summary report data. |
| **Backend** | `/notification/mp`, `/notification/dm` (+ `read`, `read-all`, `DELETE`) | `GET`/`PATCH`/`DELETE` | MP / DM | Role-scoped alerts, read-state updates, and cleanup. |
| **ML API** | `/root`, `/ml/work/predict` | `GET` / `POST` | Internal | Runs the 4-engine + XGBoost/TreeSHAP risk scoring pipeline. |
| **RAG API** | `/api/health`, `/api/chat`, `/api/chat/stream` | `GET` / `POST` | Dual-Mode | Health check, blocking chat, and SSE streaming Self-RAG pipeline. |
| **RAG API** | `/api/documents`, `/api/conversations`, `/api/feedback` | `GET`/`POST`/`PATCH`/`DELETE` | Optional | Knowledge-base index, persisted history, and user ratings. |

---

## 8. Tracked Repository Structure

The tree below maps the tracked folders across all four subsystems (generated caches, virtual environments, models/datasets in `.gitignore`, and local `.env` files are excluded):

```
MPLAD-Risk-Monitor/
├── backend/
│   ├── auth/                       # HS256 JWT issuance, decoding, and MP/DM dependencies
│   ├── config/                     # Pydantic BaseSettings environment loader
│   ├── database/                   # Supabase client & Redis connection helpers
│   ├── ml_model/service/           # Placeholder worker scorer (replaced by standalone ML service)
│   ├── routers/                    # dashboard, document, notification, projects, report, user routers
│   ├── schemas/                    # Pydantic request/response models & enums
│   ├── services/                   # Parallelized DB services, Cloudinary upload & worker/worker.py
│   ├── main.py                     # FastAPI gateway + timing telemetry & CORS middleware
│   ├── requirements.txt            # FastAPI 0.115, Supabase, Redis, Cloudinary, Passlib
│   ├── runtime.txt                 # Python 3.11.11 deployment pin
│   └── supabase_schema.sql         # 9-table PostgreSQL schema + sample seed script
├── frontend/
│   ├── public/                     # Static assets, fonts, og-preview.png, GeoJSON, robots/sitemap, llms & ARD manifests
│   ├── scripts/                    # prerender.js (SSR), optimize-geojson.mjs, & audit-a11y.cjs
│   ├── src/
│   │   ├── animations/             # Scroll reveal helpers respecting prefers-reduced-motion
│   │   ├── api/                    # HTTP clients, in-flight deduplication, and React Query hooks
│   │   ├── components/             # home/, map/ (Leaflet + AccessibleConstituencyList), shared/ (AiAssistantWidget)
│   │   ├── constants/              # Strict in-memory CACHE_TIMES tiers
│   │   ├── data/                   # Constituency risk snapshot JSON & 0-100 band helpers
│   │   ├── hooks/                  # usePageSeo & useDialogA11y
│   │   ├── pages/                  # Public SSR pages + Login + lazy MP & DA portal routes
│   │   ├── seo/                    # Centralized route metadata, BreadcrumbList JSON-LD & sitemaps
│   │   ├── store/                  # Zustand auth & UI state stores
│   │   ├── test/                   # Vitest unit, security, GeoJSON, SEO & map tests (10 suites)
│   │   ├── App.jsx                 # Shared AppProviders / AppRoutes tree for CSR + SSR
│   │   ├── entry-server.jsx        # StaticRouter SSR entry
│   │   └── main.jsx                # Conditional hydrateRoot / createRoot bootstrap
│   ├── package.json                # Node scripts & React 19 / Vite 8 / Tailwind 4 dependencies
│   ├── vercel.json                 # Explicit SPA & /api/rag proxy rewrites, Cache-Control & X-Robots-Tag
│   └── vite.config.js              # Vite 8 build & Rolldown chunk configuration
├── ML model/
│   ├── final_pipeline/
│   │   ├── data/                   # Sample input payload (sample_input.json) & vendor_registry.csv
│   │   ├── models/                 # Pre-trained artifacts (engine1_model.pkl, fund_utilization_models.pkl, composite_xgb_shap_model.pkl)
│   │   └── src/
│   │       ├── cost_anomaly_detector.py             # Engine 1: StandardScaler + Isolation Forest
│   │       ├── vendor_collusion_network_detector.py # Engine 2: NetworkX Louvain + HHI
│   │       ├── fund_utilization_forecaster.py       # Engine 3: Meta Prophet 95% CI forecast
│   │       ├── duplicate_ghost_work_detector.py     # Engine 4: SBERT + BallTree + DBSCAN
│   │       ├── feature_generator.py                 # Raw JSON -> enriched works & expenditures
│   │       ├── build_features.py                    # Multi-engine feature aggregator
│   │       ├── composite_risk_model.py              # Optuna XGBoost + Isotonic + TreeSHAP
│   │       └── run_pipeline.py                      # End-to-end JSON/CLI pipeline runner
│   ├── routes/ml_route.py          # POST/GET /ml/work/predict endpoint & schema adapter
│   ├── main.py                     # Standalone ML FastAPI service
│   └── requirements.txt            # XGBoost, Optuna, SHAP, Prophet, Sentence-Transformers, NetworkX
└── rag/
    ├── backend/
    │   ├── api/routes/             # /api/chat (SSE), /api/documents, /api/conversations, /api/feedback
    │   ├── cache/                  # Semantic response cache (cosine threshold & TTL)
    │   ├── database/               # Async SQLAlchemy engine, migrations & pgvector models
    │   ├── graph/                  # 14-node LangGraph Self-RAG DAG (workflow.py, nodes, edges, state)
    │   ├── guardrails/             # Input PII/injection checks & output grounding verifier
    │   ├── ingestion/              # CLI-only hierarchical chunker for PDF/DOCX/TXT/CSV/JSON
    │   ├── llm/                    # Gemini & Groq providers + routing policy manager
    │   ├── memory/                 # Short-term & long-term PostgreSQL memory
    │   ├── middleware/             # Per-IP RateLimitMiddleware & ConcurrencyThrottleMiddleware
    │   ├── reranking/              # Cross-encoder reranker (ms-marco-MiniLM-L-6-v2)
    │   ├── retrieval/              # Hybrid ChromaDB semantic + PostgreSQL tsvector RRF search
    │   ├── tools/                  # Document search & authenticated Supabase project lookup
    │   ├── vectorstore/            # Persistent ChromaDB collection manager
    │   └── main.py                 # RAG FastAPI server v2.0.0
    ├── data/mplads_docs/           # Official MoSPI guideline documents
    ├── scripts/                    # setup_db.py, ingest.py (CLI ingestion) & test_agent.py
    ├── docker-compose.yml          # rag-backend + pgvector/pgvector:pg17 Postgres stack
    ├── Dockerfile                  # CPU-torch containerized RAG image
    └── README.md                   # Dedicated RAG architecture & ingestion guide
```

---

## 9. Local Development & Environment Setup

### Prerequisites
- **Node.js**: `v18+` (`v20+` recommended)
- **Python**: `3.11+`
- **Databases**: A **Supabase** project (`backend/supabase_schema.sql`), **Redis** (for background job streams), and **PostgreSQL 17 with `pgvector`** (local or via `rag/docker-compose.yml`).

---

### Step 1: Configure & Start the Core Backend (`backend/`)
```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1   # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
```

Create `backend/.env` matching `backend/config/config.py`:

```env
SUPABASE_URL=https://<your-project>.supabase.co
SUPABASE_KEY=your-supabase-key
JWT_SECRET=your-shared-jwt-secret

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

REDIS_URL=redis://localhost:6379/0
AI_NOTIFICATION_AGENT_URL=http://localhost:8002
AI_NOTIFICATION_AGENT_API_KEY=local-dev-key
```

Start the API and (optionally in another terminal) the Redis Streams worker:

```bash
uvicorn main:app --reload --port 8000
# Optional worker process:
python services/worker/worker.py
```
*Interactive Swagger docs run at `http://localhost:8000/docs`.*

---

### Step 2: Configure & Start the Frontend (`frontend/`)
```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000
VITE_RAG_API_URL=http://localhost:8002
```

Start the Vite development server:
```bash
npm run dev
```
*Web portal opens at `http://localhost:5173`.*

---

### Step 3: Run the ML Inference Microservice (`ML model/`)
```bash
cd "ML model"
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```
*ML Swagger docs run at `http://localhost:8001/docs` and health check at `http://localhost:8001/root`.*

---

### Step 4: Run the Self-RAG Statutory Service (`rag/`)
Copy `rag/.env.example` to `rag/.env` and provide at least one LLM key (`GEMINI_API_KEY` or `GROQ_API_KEY`), matching `JWT_SECRET`, `SUPABASE_URL`, and `SUPABASE_KEY` if you want authenticated MP/DM project lookup.

- **Option A — Local Python + Postgres (Port `8002` alongside Core Backend)**:
  Set `BACKEND_PORT=8002` in `rag/.env`, ensure PostgreSQL with `pgvector` is running, ingest MoSPI docs once via `rag/scripts/ingest.py`, and run:
  ```bash
  cd rag/backend
  pip install -r requirements.txt
  python main.py
  ```
- **Option B — Docker Compose (`pgvector/pgvector:pg17` + RAG API)**:
  ```bash
  cd rag
  docker compose up --build
  ```
- **Windows Quick Launcher**: `rag/start.ps1` starts the RAG backend alongside its local test UI when running standalone. See [`rag/README.md`](rag/README.md) for detailed ingestion and Postgres scripts.

> 🔒 **Security Notice**: Never commit `.env` or credential files. Secret patterns and local virtual environments are ignored via `.gitignore`.

---

## 10. Verification, Testing & Code Quality

```bash
# 1. Frontend Unit, GeoJSON, SEO & Component Tests (10 suites, 53 passing tests)
cd frontend
npm test

# 2. Production Build + React SSR Prerendering + Sitemap Generation
npm run build

# 3. High-Speed Static Analysis (Oxlint)
npm run lint

# 4. Browser WCAG 2.0 / 2.1 / 2.2 A/AA Audit (Chromium + axe-core)
npm run lint:a11y

# 5. Standalone ML Pipeline CLI Smoke Run (from "ML model/")
cd "../ML model"
python final_pipeline/src/run_pipeline.py --input final_pipeline/data/sample_input.json --output ./pipeline_run/output.json
```

---

## 11. Planned Enhancements & Roadmap

1. **Direct Redis Worker → ML Ensemble Wiring**:
   Replace the random placeholder in `backend/ml_model/service/risk_service.py` with an HTTP/queue bridge into `ML model/` so every queued proposal receives real 4-engine + TreeSHAP scores asynchronously.
2. **Earth Observation & Remote Sensing Validation**:
   Integrate satellite imagery APIs (e.g., ISRO Bhuvan / Sentinel-2) to cross-verify physical construction progress at project coordinates before milestone fund release.
3. **Live Corporate Registry Integration**:
   Connect directly to the Ministry of Corporate Affairs (MCA) API to audit contractor directorships and flag shell entities automatically.
4. **Session Security Hardening**:
   Migrate client-side JWT token storage from browser `localStorage` to `HttpOnly`, `SameSite=Strict` cookies to reduce XSS token exposure.
5. **Cross-Portal E2E Integration Tests**:
   Add Playwright journeys covering MP submission, Redis worker scoring, DM inspection, and Self-RAG streaming verification.

---

## 12. Search Taxonomy & SEO Metadata

- **Primary Governance Keywords**: `MPLADS`, `MoSPI`, `Member of Parliament Local Area Development Scheme`, `Government of India`, `Public Capital Expenditure Monitoring`, `District Magistrate Review Queue`, `Constituency Fund Tracking`, `Smart India Hackathon SIH 2026`, `Digital India GovTech`.
- **AI & Fraud Auditing Keywords**: `Public Works Fraud Detection`, `Cost Anomaly Detection`, `Schedule of Rates SoR Auditing`, `Isolation Forest Public Finance`, `Vendor Collusion Network`, `Louvain Community Bipartite Graphs`, `Meta Prophet Fund Forecasting`, `Ghost Work Detection`, `Sentence-BERT BallTree DBSCAN`, `TreeSHAP Explainable AI`.
- **Technical Architecture Keywords**: `React 19 SSR Prerendering`, `Vite 8 Rolldown`, `Tailwind CSS 4`, `FastAPI Asynchronous Backend`, `Redis Streams Worker`, `Supabase PostgreSQL`, `Self-RAG LangGraph ChromaDB`, `In-Memory TanStack Query`, `WCAG 2.2 AA Browser Audit`, `Leaflet GeoJSON Choropleth`.

---

## 13. License & Disclaimers

- **License**: Prototype source codebase shared under MIT terms.
- **Prototype Notice**: Built as an **independent Smart India Hackathon (SIH 2026) prototype** inspired by public guidelines published by the **Ministry of Statistics and Programme Implementation (MoSPI)**. It is not affiliated with, operated by, or endorsed by the Government of India; public map views utilize demonstration/synthetic baseline metrics for evaluation.

---

<p align="center">
  <b>MPLADS Risk Monitor</b> • <i>Transparent Governance for All</i><br/>
  Empowering Members of Parliament and District Collectors through Data-Driven Accountability.
</p>

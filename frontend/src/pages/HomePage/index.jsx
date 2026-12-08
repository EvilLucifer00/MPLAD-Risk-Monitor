import React, { useState, useEffect, Suspense, lazy } from "react";
import { Link } from "react-router-dom";
import Toolbar from "../../components/shared/Toolbar";
import Card from "../../components/shared/Card";
import {
  IconWallet,
  IconShieldExclamation,
  IconChartBar,
  IconScale,
} from "../../components/shared/HomeIcons";
import IndianMonumentsSkyline from "../../components/shared/IndianMonumentsSkyline";
import EmblemImage from "../../components/shared/EmblemImage";
import Footer from "../../components/shared/Footer";
import usePageSeo from "../../hooks/usePageSeo";
import { ROUTE_METADATA } from "../../seo/routeMetadata";

// Code-split below-the-fold & secondary components to ensure instantaneous FCP and LCP
const RiskMap = lazy(() => import("../../components/map/RiskMap"));
const OverviewSection = lazy(() => import("../../components/home/OverviewSection"));
const HowItWorksSection = lazy(() => import("../../components/home/HowItWorksSection"));
const KeyFeaturesSection = lazy(() => import("../../components/home/KeyFeaturesSection"));
const AiAssistantWidget = lazy(() => import("../../components/shared/AiAssistantWidget.jsx"));

const Home = () => {
  usePageSeo(ROUTE_METADATA['/']);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterState, setFilterState] = useState("");
  const [filterRisk, setFilterRisk] = useState("");
  const [statesList, setStatesList] = useState([]);
  const [mapMounted, setMapMounted] = useState(false);
  const [aiMounted, setAiMounted] = useState(false);

  const mapContainerRef = React.useRef(null);

  useEffect(() => {
    // 1. Defer heavy geospatial Map until viewport intersection or first user interaction
    const triggerMap = () => {
      setMapMounted(true);
      window.removeEventListener("scroll", triggerMap);
      window.removeEventListener("pointerdown", triggerMap);
      window.removeEventListener("keydown", triggerMap);
    };

    window.addEventListener("scroll", triggerMap, { passive: true, once: true });
    window.addEventListener("pointerdown", triggerMap, { passive: true, once: true });
    window.addEventListener("keydown", triggerMap, { passive: true, once: true });

    let observer;
    if (typeof window !== "undefined" && "IntersectionObserver" in window && mapContainerRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            triggerMap();
            if (observer) observer.disconnect();
          }
        },
        { rootMargin: "150px" }
      );
      observer.observe(mapContainerRef.current);
    }

    // 2. Defer AI Assistant Widget off the critical path until first user scroll/interaction
    const triggerAi = () => {
      setAiMounted(true);
      window.removeEventListener("scroll", triggerAi);
      window.removeEventListener("pointerdown", triggerAi);
    };

    window.addEventListener("scroll", triggerAi, { passive: true, once: true });
    window.addEventListener("pointerdown", triggerAi, { passive: true, once: true });

    return () => {
      window.removeEventListener("scroll", triggerMap);
      window.removeEventListener("pointerdown", triggerMap);
      window.removeEventListener("keydown", triggerMap);
      window.removeEventListener("scroll", triggerAi);
      window.removeEventListener("pointerdown", triggerAi);
      if (observer) observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if ((searchTerm || filterState || filterRisk) && !mapMounted) {
      setMapMounted(true);
    }
  }, [searchTerm, filterState, filterRisk, mapMounted]);

  useEffect(() => {
    // Scroll progress indicator fallback for browsers lacking CSS animation-timeline
    if (typeof window === 'undefined') return;
    if (window.CSS && window.CSS.supports && window.CSS.supports('animation-timeline', 'scroll()')) return;

    const progressEl = document.querySelector('.scroll-progress-indicator');
    if (!progressEl) return;

    const handleScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable > 0) {
        const progressPercentage = Math.min(Math.max(window.scrollY / scrollable, 0), 1);
        progressEl.style.transform = `scaleX(${progressPercentage})`;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <div className="w-full bg-slate-50 relative overflow-x-clip min-h-screen">
      {/* Scroll Progress Bar (Indian Flag Tiranga: Saffron, White, Green with smoothly blended boundaries) */}
      <div
        className="fixed top-0 left-0 right-0 h-[3.5px] origin-left z-[9999] pointer-events-none scroll-progress-indicator"
        aria-hidden="true"
      />

      {/* Official Header Toolbar */}
      <Toolbar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterState={filterState}
        setFilterState={setFilterState}
        filterRisk={filterRisk}
        setFilterRisk={setFilterRisk}
        statesList={statesList}
      />

      {/* Main Top Section */}
      <div className="w-full relative pb-4 px-4 sm:px-6 lg:px-12">
        <main
          id="main-content"
          className="max-w-7xl mx-auto flex flex-col lg:flex-row w-full flex-1 min-h-0 relative z-10"
        >
          {/* Left Column: Hero & Pillars */}
          <div className="w-full lg:w-[50%] py-4 lg:pr-6 flex flex-col border-b border-slate-200/80 pb-6 lg:border-b-0 lg:pb-4 lg:border-r">
            {/* Page 1 Hero Card */}
            <div className="relative w-full mb-4 shadow-xl rounded-3xl shrink-0 overflow-hidden isolate transform-gpu clip-corners-fix">
              {/* Semantic Responsive Hero LCP Image */}
              <picture className="pointer-events-none select-none">
                <source
                  media="(max-width: 640px)"
                  type="image/avif"
                  srcSet="/images/mplad_headquarters-mobile.avif"
                />
                <source
                  media="(max-width: 640px)"
                  type="image/webp"
                  srcSet="/images/mplad_headquarters-mobile.webp"
                />
                <source
                  media="(max-width: 640px)"
                  type="image/jpeg"
                  srcSet="/images/mplad_headquarters-mobile.jpg"
                />
                <source
                  type="image/avif"
                  srcSet="/images/mplad_headquarters.avif"
                />
                <source
                  type="image/webp"
                  srcSet="/images/mplad_headquarters.webp"
                />
                <img
                  src="/images/mplad_headquarters.jpg"
                  alt=""
                  aria-hidden="true"
                  width={1200}
                  height={526}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover object-center animate-ken-burns rounded-3xl"
                />
              </picture>
              {/* Premium Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-tr from-[#123b63]/95 via-[#123b63]/70 to-black/30 rounded-3xl pointer-events-none" />

              <div className="relative z-10 px-5 sm:px-6 py-4 sm:py-5 flex flex-col h-full justify-between">
                {/* Government Logo + Information */}
                <div className="flex items-center gap-3 pb-3 border-b border-white/15">
                  <EmblemImage
                    width="32"
                    height="40"
                    alt="MPLADS Risk Monitor"
                    className="w-8 h-10 object-contain drop-shadow-sm"
                  />
                  <div className="text-white leading-tight">
                    <div className="flex items-center gap-2">
                      <p className="text-[10px] sm:text-[11px] uppercase tracking-widest text-slate-200 font-bold">
                        Smart India Hackathon 2026
                      </p>
                      <span className="text-white/40 text-[9px]">•</span>
                      <span className="text-[10px] font-semibold text-cyan-300 uppercase tracking-wider">
                        Independent Prototype
                      </span>
                    </div>
                    <p className="font-semibold text-xs sm:text-[13px] text-white tracking-tight mt-0.5">
                      Public Data-Driven MPLADS Monitoring Framework
                    </p>
                  </div>
                </div>

                {/* Scheme Identity & Headline */}
                <div className="my-2.5 sm:my-4">
                  <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-cyan-300 block mb-1">
                    Member of Parliament Local Area Development Scheme (MPLADS)
                  </span>

                  <h1 className="font-extrabold text-2xl sm:text-3xl lg:text-[28px] text-white leading-tight tracking-tight drop-shadow-md">
                    Connecting Public Funds to{" "}
                    <span className="text-cyan-300 relative inline-block">
                      Public Impact
                      <span className="absolute -bottom-1 left-0 w-full h-[2.5px] bg-cyan-400 rounded-full opacity-90" />
                    </span>
                  </h1>

                  <p className="hidden sm:inline font-normal mt-2 sm:mt-2.5 text-xs text-slate-200 leading-relaxed max-w-xl">
                    Independent prototype demonstrating data-driven risk surveillance,
                    fund utilization analytics, and heuristic audit indicators across 543 Parliamentary
                    Constituencies using public data.
                  </p>
                </div>

                {/* Statutory Key Facts Strip - Hidden on mobile so image is not excessively cropped */}
                <div className="hidden sm:flex pt-2.5 border-t border-white/15 flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-200">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    <span className="text-slate-300">
                      Statutory Allocation:
                    </span>
                    <span className="font-semibold text-white tabular-nums">
                      ₹5.00 Cr / MP
                    </span>
                  </div>
                  <span className="text-white/30 hidden sm:inline">•</span>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span className="text-slate-300">Coverage:</span>
                    <span className="font-semibold text-white">
                      543 Constituencies
                    </span>
                  </div>
                  <span className="text-white/30 hidden sm:inline">•</span>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span className="text-slate-300">Scheme Nature:</span>
                    <span className="font-semibold text-white">
                      Non-Lapsable Fund
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Core Scheme Pillars Header */}
            <div className="px-1 flex-1 flex flex-col">
              <div className="border-b border-slate-200 pb-2 mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#123b63]">
                  Core Scheme Pillars
                </span>
                <p className="text-xs text-slate-600 mt-0.5">
                  Key functional objectives established under the official
                  MPLADS governance framework.
                </p>
              </div>

              {/* Informational Cards Grid (Non-interactive) */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <Card
                  index="01"
                  title="Fund Tracking"
                  icon={IconWallet}
                  accent="emerald"
                  tag="Allocation"
                  metric="₹5 Cr / Seat"
                  description="Real-time monitoring of fund releases, sanction orders, and utilization certificates."
                />
                <Card
                  index="02"
                  title="Risk Assessment"
                  icon={IconShieldExclamation}
                  accent="amber"
                  tag="Surveillance"
                  metric="4-Engine Check"
                  description="Algorithmic rate variance, delay hazards, and vendor concentration scoring."
                />
                <Card
                  index="03"
                  title="State Benchmarks"
                  icon={IconChartBar}
                  accent="cyan"
                  tag="543 Seats"
                  metric="National Analytics"
                  description="Comparative expenditure velocity and project completion rates across states."
                />
                <Card
                  index="04"
                  title="Statutory Audit"
                  icon={IconScale}
                  accent="navy"
                  tag="Transparency"
                  metric="MoSPI Audit Log"
                  description="Public accountability through immutable record trails and guideline validation."
                />
              </div>

              {/* Statutory Framework Quick Notice */}
              <div className="mt-3.5 bg-slate-100/80 border border-slate-200 rounded p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#123b63]" aria-hidden="true" />
                  <span className="font-semibold text-slate-800 text-[11px]">
                    Guideline Basis:
                  </span>
                  <span className="text-[11px] text-slate-700">
                    MoSPI Non-Lapsable Fund Framework
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-[11px]">
                  <Link to="/methodology" className="font-semibold text-[#123b63] hover:underline">
                    0–100 Risk Methodology
                  </Link>
                  <span className="text-slate-400" aria-hidden="true">•</span>
                  <Link to="/data-sources" className="font-semibold text-[#123b63] hover:underline">
                    Data &amp; Synthetic Disclosures
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: GIS Map Container */}
          <div
            id="geospatial-map"
            className="w-full lg:w-[50%] py-4 lg:pl-6 flex flex-col items-start"
          >
            <div className="w-full border-b border-slate-200 pb-2 mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#123b63]">
                National Interactive Map
              </span>
              <p className="text-xs text-slate-600 mt-0.5">
                Constituency boundary choropleth based on official Survey of
                India cartographic data.
              </p>
            </div>

            <div
              ref={mapContainerRef}
              onMouseEnter={() => !mapMounted && setMapMounted(true)}
              onTouchStart={() => !mapMounted && setMapMounted(true)}
              className="relative z-10 w-full h-[360px] sm:h-[440px] lg:h-[640px] overflow-hidden mt-3 sm:mt-5"
            >
              {mapMounted ? (
                <Suspense
                  fallback={
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-600">
                      <div className="w-8 h-8 border-2 border-[#123b63] border-t-transparent rounded-full animate-spin"></div>
                      <p className="text-xs font-medium text-slate-600 mt-3">
                        Loading Geospatial Data...
                      </p>
                    </div>
                  }
                >
                  <RiskMap
                    searchTerm={searchTerm}
                    filterState={filterState}
                    filterRisk={filterRisk}
                    setStatesList={setStatesList}
                  />
                </Suspense>
              ) : (
                <button
                  type="button"
                  onClick={() => setMapMounted(true)}
                  aria-label="Load interactive national constituency risk map"
                  className="w-full h-full flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123b63]"
                >
                  <div className="w-8 h-8 border-2 border-[#123b63] border-t-transparent rounded-full animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  <span className="text-xs font-medium text-slate-700 mt-3">
                    Click to load national constituency map
                  </span>
                </button>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* ── Official Scheme Transition Divider ── */}
      <div
        className="w-full bg-slate-100/80 border-y border-slate-200 py-3 sm:py-3.5 px-4 sm:px-6 lg:px-12 relative z-10"
        role="separator"
        aria-label="Section Transition Divider"
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-600">
          {/* Left: National Scheme Identification */}
          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-0.5 shrink-0" aria-hidden="true">
              <span className="w-5 h-0.5 bg-[#FF9933] rounded-full" />
              <span className="w-5 h-0.5 bg-slate-300 rounded-full" />
              <span className="w-5 h-0.5 bg-[#138808] rounded-full" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#123b63]">
                National Development Analytics &amp; Public Data Study
              </span>
              <p className="text-[11px] text-slate-700 hidden sm:block">
                Independent Smart India Hackathon Prototype • Synthetic &amp; Public Baseline Analytics
              </p>
            </div>
          </div>

          {/* Right: Architectural Skyline Silhouette & Motto */}
          <div className="flex items-center gap-4">
            <IndianMonumentsSkyline
              variant="light"
              className="w-[180px] sm:w-[240px] lg:w-[300px] h-[32px] sm:h-[38px] opacity-70"
            />
            <div className="hidden md:flex items-center gap-1.5 pl-3 border-l border-slate-300 text-[10px] font-bold tracking-widest text-slate-700 uppercase whitespace-nowrap">
              <span>Sabka Saath</span>
              <span className="text-[#c2410c]" aria-hidden="true">•</span>
              <span>Sabka Vikas</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scheme Information & Statistics */}
      <div className="w-full relative">
        <Suspense fallback={<div className="min-h-[120px]" />}>
          <OverviewSection />
        </Suspense>

        <Suspense fallback={<div className="min-h-[120px]" />}>
          <HowItWorksSection />
        </Suspense>

        <Suspense fallback={<div className="min-h-[120px]" />}>
          <KeyFeaturesSection />
        </Suspense>

        {/* Official Governance Mandate Section */}
        <section className="bg-slate-100 px-4 sm:px-6 lg:px-12 py-8 border-b border-slate-200">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-6 md:gap-12 items-start">
            <div className="md:w-64 shrink-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#123b63]">
                Policy Framework
              </span>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight mt-0.5">
                Statutory Mandate
              </h2>
            </div>

            <div className="flex-1">
              <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                The Member of Parliament Local Area Development Scheme is
                administered under operational guidelines formulated by the
                Ministry of Statistics and Programme Implementation (MoSPI). Funds
                are dedicated to creating durable public capital assets of
                community priority across parliamentary constituencies. Read the{' '}
                <Link to="/about" className="font-semibold text-[#123b63] hover:underline">
                  SIH 2026 project overview
                </Link>{' '}
                or inspect how our heuristic scores are computed in the{' '}
                <Link to="/methodology" className="font-semibold text-[#123b63] hover:underline">
                  methodology documentation
                </Link>
                .
              </p>
            </div>

            <div className="md:w-72 shrink-0 border-l border-slate-300 pl-4">
              <p className="text-xs font-semibold text-slate-800">
                Design Reference &amp; Prototype Scope
              </p>
              <p className="text-[11px] text-slate-700 mt-1">
                Informed by open-data clarity and public accessibility practices; uses demonstration baseline figures for public risk visualization (see{' '}
                <Link to="/data-sources" className="font-semibold text-[#123b63] hover:underline">
                  Data Sources
                </Link>
                ).
              </p>
            </div>
          </div>
        </section>

        {/* Prototype Footer with Transparency Links and Statutory Disclaimer */}
        <Footer />
      </div>

      {aiMounted && (
        <Suspense fallback={null}>
          <AiAssistantWidget />
        </Suspense>
      )}
    </div>
  );
};

export default Home;

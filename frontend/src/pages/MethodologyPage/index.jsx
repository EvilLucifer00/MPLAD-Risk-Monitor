import React from 'react';
import { Link } from 'react-router-dom';
import Toolbar from '../../components/shared/Toolbar';
import Footer from '../../components/shared/Footer';
import usePageSeo from '../../hooks/usePageSeo';
import { ROUTE_METADATA } from '../../seo/routeMetadata';
import {
  TbShieldCheck,
  TbMathFunction,
  TbAlertTriangle,
  TbCircleCheck,
  TbListNumbers,
  TbBulb,
} from 'react-icons/tb';

const MethodologyPage = () => {
  usePageSeo(ROUTE_METADATA['/methodology']);

  const STEPS = [
    {
      num: '01',
      title: 'Data Ingestion & Sanitization',
      desc: 'Ingests constituency allotments, MP recommendation logs, and district administrative sanction timestamps, standardizing fiscal dates and rupee values across all 543 Lok Sabha seats.',
    },
    {
      num: '02',
      title: 'Financial Allocation Normalization',
      desc: 'Scales cumulative fund entitlements against the tenure timeline to prevent newly elected constituencies from appearing falsely under-utilized compared to multi-term constituencies.',
    },
    {
      num: '03',
      title: 'Utilization Rate Analysis',
      desc: 'Calculates the ratio of verified field expenditure to released installments, flagging persistent idle balances that fail to deliver community assets.',
    },
    {
      num: '04',
      title: 'Milestone Delay Detection',
      desc: 'Compares recommendation-to-sanction timelines against the statutory 75-day MoSPI guideline, identifying administrative logjams at the district level.',
    },
    {
      num: '05',
      title: 'Cost Deviation & Escalation Analysis',
      desc: 'Measures variance between preliminary estimated sanctions and final contractor disbursements to isolate unexpected fiscal creep.',
    },
    {
      num: '06',
      title: 'Temporal Clustering Detection',
      desc: 'Monitors the distribution of recommendations across parliamentary terms to detect rushed last-quarter contract allocations before electoral codes of conduct.',
    },
    {
      num: '07',
      title: 'Weighted Composite Heuristic Scoring',
      desc: 'Combines multi-dimensional indicators into a calibrated 0–100 risk index prioritizing critical bottlenecks for administrative attention.',
    },
    {
      num: '08',
      title: 'Five-Tier Categorization & Explainability',
      desc: 'Maps normalized 0–100 scores onto the UI classification bands (Very Low <20, Low 20–39, Moderate 40–59, High 60–79, Critical 80–100) alongside missing-data fallbacks.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-800">
      <Toolbar />

      <main id="main-content" className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 text-xs text-slate-500">
            <li>
              <Link to="/" className="hover:text-[#123b63] transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-semibold text-[#123b63]" aria-current="page">
              Risk Methodology
            </li>
          </ol>
        </nav>

        {/* Hero Header */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-10 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-blue-50/60 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#123b63] text-xs font-bold uppercase tracking-wider mb-4 border border-slate-200">
              <TbMathFunction size={15} />
              <span>Algorithmic Transparency</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#123b63] tracking-tight leading-tight">
              Risk Scoring Methodology & Anomaly Heuristics
            </h1>
            <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
              Full technical breakdown of the 8-step analytical pipeline, statistical indicator formulas,
              and composite risk scoring weights.
            </p>
          </div>
        </div>

        {/* Key Caveat Banner */}
        <div
          role="region"
          aria-label="Analytical Nature Notice"
          className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 mb-10 flex items-start gap-3.5 text-blue-950"
        >
          <TbShieldCheck size={24} className="text-blue-800 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm leading-relaxed">
            <strong className="font-bold block mb-1">
              Important: Risk Scores are Prioritization Signals, Not Proof of Wrongdoing
            </strong>
            <p>
              Risk scores generated by this prototype are <strong>heuristic indicators designed to assist administrators</strong> in
              identifying processing bottlenecks, pending paperwork, or unspent balances. A High Risk designation indicates
              statutory delay or unfulfilled reporting milestones — it does <strong>not</strong> constitute an accusation,
              presumption, or proof of corruption or financial malpractice.
            </p>
          </div>
        </div>

        {/* The 8-Step Pipeline */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs mb-8">
          <h2 className="text-xl font-bold text-[#123b63] mb-6 flex items-center gap-2">
            <TbListNumbers className="text-cyan-700" size={24} />
            <span>The 8-Step Anomaly Detection Pipeline</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {STEPS.map((s) => (
              <div
                key={s.num}
                className="p-5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3.5 hover:border-slate-300 transition-colors"
              >
                <span className="text-lg font-black text-[#123b63]/80 font-mono shrink-0">
                  {s.num}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#123b63] mb-1">
                    {s.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Composite Risk Formula & Weight Breakdown */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs mb-8">
          <h2 className="text-xl font-bold text-[#123b63] mb-3 flex items-center gap-2">
            <TbMathFunction className="text-cyan-700" size={24} />
            <span>Composite Risk Score Weighting Formula</span>
          </h2>
          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            The overall Constituency Risk Score (0 to 100) is calculated as a calibrated weighted sum
            of four primary governance dimensions:
          </p>

          {/* Mathematical Formula Display */}
          <div className="p-4 rounded-xl bg-slate-900 text-white font-mono text-xs sm:text-sm overflow-x-auto mb-6">
            <code>
              Risk Score = (0.35 × Utilisation_Lag) + (0.25 × Sanction_Delay) + (0.20 × Cost_Variance) + (0.20 × Execution_Lag)
            </code>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <span className="text-2xl font-black text-[#123b63] block">35%</span>
              <strong className="text-xs font-bold text-slate-800 block mt-1">Utilisation Lag</strong>
              <p className="text-[11px] text-slate-600 mt-1">
                Penalizes unspent capital balances and low expenditure ratios relative to released tranches.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <span className="text-2xl font-black text-[#123b63] block">25%</span>
              <strong className="text-xs font-bold text-slate-800 block mt-1">Sanction Delay</strong>
              <p className="text-[11px] text-slate-600 mt-1">
                Evaluates days elapsed past the statutory 75-day MoSPI deadline for district approvals.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <span className="text-2xl font-black text-[#123b63] block">20%</span>
              <strong className="text-xs font-bold text-slate-800 block mt-1">Cost Variance</strong>
              <p className="text-[11px] text-slate-600 mt-1">
                Measures deviation between administrative sanctions and actual contractor payouts.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <span className="text-2xl font-black text-[#123b63] block">20%</span>
              <strong className="text-xs font-bold text-slate-800 block mt-1">Execution Lag</strong>
              <p className="text-[11px] text-slate-600 mt-1">
                Flags projects ongoing past their scheduled physical completion date (typically 12 months).
              </p>
            </div>
          </div>
        </section>

        {/* Risk Tiers & Actions */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs mb-8">
          <h2 className="text-xl font-bold text-[#123b63] mb-2">
            0–100 Risk Tier Classification Thresholds
          </h2>
          <p className="text-sm text-slate-600 mb-5 leading-relaxed">
            Every constituency score from <code className="text-xs font-mono bg-slate-100 px-1 py-0.5 rounded">0</code> to <code className="text-xs font-mono bg-slate-100 px-1 py-0.5 rounded">100</code> is classified deterministically using the same threshold helper (<code className="text-xs font-mono bg-slate-100 px-1 py-0.5 rounded">getRiskLevel()</code>) that drives the{' '}
            <Link to="/#geospatial-map" className="font-semibold text-[#123b63] hover:underline">
              interactive choropleth map
            </Link>
            . Null or unavailable records are categorized safely as <strong>No Data</strong>.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
            <div className="p-4 rounded-xl border border-emerald-300 bg-emerald-50/70">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm mb-1">
                <TbCircleCheck size={17} aria-hidden="true" />
                <span>Very Low (0 – 19)</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed mt-1.5">
                Timely sanctions, steady expenditure velocity, and minimal flagged variance.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-green-300 bg-green-50/70">
              <div className="flex items-center gap-2 text-green-900 font-bold text-sm mb-1">
                <TbCircleCheck size={17} aria-hidden="true" />
                <span>Low (20 – 39)</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed mt-1.5">
                Minor isolated delays or low variance within expected monitoring ranges.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/70">
              <div className="flex items-center gap-2 text-amber-950 font-bold text-sm mb-1">
                <TbAlertTriangle size={17} aria-hidden="true" />
                <span>Moderate (40 – 59)</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed mt-1.5">
                Elevated sanction lags near the 75-day norm or moderate pending utilization.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-orange-300 bg-orange-50/70">
              <div className="flex items-center gap-2 text-orange-950 font-bold text-sm mb-1">
                <TbAlertTriangle size={17} aria-hidden="true" />
                <span>High (60 – 79)</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed mt-1.5">
                Sustained execution slippage, cost variance, or concentrated sanction bottlenecks.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-rose-300 bg-rose-50/70">
              <div className="flex items-center gap-2 text-rose-950 font-bold text-sm mb-1">
                <TbAlertTriangle size={17} aria-hidden="true" />
                <span>Critical (80 – 100)</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed mt-1.5">
                Compounded delays, idle fund balances, and anomaly clusters prioritized for review.
              </p>
            </div>
          </div>

          {/* Worked Example & Data Alignment */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700 leading-relaxed space-y-1.5">
            <h3 className="font-bold text-sm text-[#123b63]">
              Worked Scoring Example &amp; Missing-Data Handling
            </h3>
            <p>
              Suppose a synthetic baseline constituency evaluates to <code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">Utilisation_Lag = 60</code>, <code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">Sanction_Delay = 40</code>, <code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">Cost_Variance = 35</code>, and <code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">Execution_Lag = 50</code>. Its composite score is <code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">(0.35×60) + (0.25×40) + (0.20×35) + (0.20×50) = 21 + 10 + 7 + 10 = 48</code>, classifying it as <strong>Moderate (40–59)</strong>.
            </p>
            <p>
              Constituency detail cards also expose five granular demonstration sub-scores (<code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">financial_risk</code>, <code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">execution_risk</code>, <code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">vendor_risk</code>, <code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">geographic_risk</code>, <code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">timeline_risk</code>). Review exact schema definitions and synthetic disclosures in{' '}
              <Link to="/data-sources" className="font-semibold text-[#123b63] hover:underline">
                Data Sources &amp; Integrity
              </Link>{' '}
              or read the{' '}
              <Link to="/about" className="font-semibold text-[#123b63] hover:underline">
                About page
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Machine Learning & AI Honest Disclosure */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl font-bold text-[#123b63] mb-3 flex items-center gap-2">
            <TbBulb className="text-cyan-700" size={24} />
            <span>Honest Model & Algorithm Disclosure</span>
          </h2>
          <div className="text-sm text-slate-600 space-y-3 leading-relaxed">
            <p>
              In alignment with principles of responsible AI and open governance, this prototype is fully transparent about its algorithmic implementation:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-slate-700">
              <li>
                <strong>Heuristic vs Black-Box Models:</strong> The scoring engine runs on deterministic, auditable mathematical heuristics rather than opaque deep neural networks. Every score can be directly decomposed into its underlying sanction days, expenditure figures, and milestone dates.
              </li>
              <li>
                <strong>Retrieval-Augmented Chatbot:</strong> The assistant widget uses semantic vector retrieval strictly grounded in statutory MPLADS guidelines documents, answering governance queries with citations rather than generating unverified assertions.
              </li>
            </ul>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default MethodologyPage;

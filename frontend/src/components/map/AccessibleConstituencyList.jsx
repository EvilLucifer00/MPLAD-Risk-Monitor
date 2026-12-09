import React, { useMemo, useState, useEffect } from 'react';
import { riskData, getRiskLevel, getRiskColor } from '../../data/riskData';

const MOBILE_PAGE_SIZE = 5;
const DESKTOP_PAGE_SIZE = 11;

function getIsMobileViewport() {
  if (typeof window === 'undefined') return false;
  if (typeof window.matchMedia === 'function') {
    const mql = window.matchMedia('(max-width: 639px)');
    if (mql && typeof mql.matches === 'boolean' && window.innerWidth === 0) {
      return mql.matches;
    }
  }
  return window.innerWidth < 640;
}

const LEVEL_BADGE_STYLES = {
  'VERY LOW': 'bg-emerald-50 text-emerald-900 border-emerald-300',
  LOW: 'bg-green-50 text-green-900 border-green-300',
  MODERATE: 'bg-amber-50 text-amber-950 border-amber-300',
  HIGH: 'bg-orange-50 text-orange-950 border-orange-300',
  CRITICAL: 'bg-rose-50 text-rose-950 border-rose-300',
  'No Data': 'bg-slate-100 text-slate-700 border-slate-300',
};

const LEVEL_DISPLAY_LABELS = {
  'VERY LOW': 'Very Low',
  LOW: 'Low',
  MODERATE: 'Moderate',
  HIGH: 'High',
  CRITICAL: 'Critical',
  'No Data': 'No Data',
};

export function filterConstituencyRecords(records, { searchTerm = '', filterState = '', filterRisk = '', hoveredRiskLevel = null } = {}) {
  const normalizedSearch = searchTerm.trim().toLowerCase();

  return records.filter((item) => {
    const pcName = (item.constituency || item.pc_name || '').toLowerCase();
    const stName = item.state || item.st_name || '';
    const rLevel = getRiskLevel(item.risk_score);

    if (filterState && stName !== filterState) return false;
    if (filterRisk && filterRisk !== 'ALL' && rLevel !== filterRisk) return false;
    if (hoveredRiskLevel && rLevel !== hoveredRiskLevel) return false;
    if (normalizedSearch && !pcName.includes(normalizedSearch) && !stName.toLowerCase().includes(normalizedSearch)) {
      return false;
    }
    return true;
  });
}

const AccessibleConstituencyList = ({
  searchTerm = '',
  filterState = '',
  filterRisk = '',
  hoveredRiskLevel = null,
  selectedConstituency = null,
  onSelectConstituency,
}) => {
  const [page, setPage] = useState(0);
  const [isMobile, setIsMobile] = useState(getIsMobileViewport);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const pageSize = isMobile ? MOBILE_PAGE_SIZE : DESKTOP_PAGE_SIZE;

  const filtered = useMemo(
    () =>
      filterConstituencyRecords(riskData, {
        searchTerm,
        filterState,
        filterRisk,
        hoveredRiskLevel,
      }),
    [searchTerm, filterState, filterRisk, hoveredRiskLevel]
  );

  useEffect(() => {
    setPage(0);
  }, [searchTerm, filterState, filterRisk, hoveredRiskLevel]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const startIdx = safePage * pageSize;
  const pageItems = filtered.slice(startIdx, startIdx + pageSize);

  return (
    <div
      className="w-full lg:h-full flex flex-col bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden"
      role="region"
      aria-label="Accessible constituency risk directory"
    >
      {/* Directory Status Header */}
      <div className="shrink-0 px-4 sm:px-5 py-3 bg-slate-50/95 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="font-semibold text-slate-800" aria-live="polite">
          Showing {filtered.length === 0 ? 0 : startIdx + 1}–{Math.min(startIdx + pageSize, filtered.length)} of{' '}
          {filtered.length} constituencies
        </p>
        <span className="text-[11px] text-slate-600 font-semibold tabular-nums">
          Page {safePage + 1} of {totalPages}
        </span>
      </div>

      {/* Keyboard-Scrollable Semantic Table Container (stacked cards on mobile, 5-column table on sm+) */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Constituency risk scores table"
        className="lg:flex-1 lg:min-h-0 overflow-x-hidden lg:overflow-auto overscroll-contain custom-scrollbar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#123b63]"
      >
        {pageItems.length === 0 ? (
          <div className="h-full min-h-[220px] flex flex-col items-center justify-center px-6 py-10 text-center">
            <p className="text-sm font-semibold text-slate-800">No matching constituencies</p>
            <p className="text-xs text-slate-600 mt-1 max-w-xs">
              Try clearing your state or risk filter in the top toolbar to view all 543 constituencies.
            </p>
          </div>
        ) : (
          <table className="block sm:table w-full text-left border-collapse text-xs">
            <caption className="sr-only">
              Parliamentary constituencies filtered by search, state, and risk level
            </caption>
            <thead className="sr-only sm:not-sr-only sm:sticky sm:top-0 sm:z-10 sm:bg-slate-50 sm:shadow-[0_1px_0_0_theme(colors.slate.200)] text-[11px] uppercase tracking-wider text-slate-700">
              <tr className="sm:table-row">
                <th scope="col" className="pl-4 pr-2.5 py-3 font-bold">
                  Constituency
                </th>
                <th scope="col" className="hidden sm:table-cell px-2.5 py-3 font-bold">
                  State / UT
                </th>
                <th scope="col" className="px-2.5 py-3 font-bold">
                  Score
                </th>
                <th scope="col" className="px-2.5 py-3 font-bold">
                  Category
                </th>
                <th scope="col" className="pl-2.5 pr-4 py-3 font-bold text-right">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="block sm:table-row-group divide-y divide-slate-200/80 sm:divide-slate-100">
              {pageItems.map((item) => {
                const level = getRiskLevel(item.risk_score);
                const levelText = LEVEL_DISPLAY_LABELS[level] || level;
                const badgeClass = LEVEL_BADGE_STYLES[level] || LEVEL_BADGE_STYLES['No Data'];
                const color = getRiskColor(item.risk_score);
                const isSelected = selectedConstituency?.pc_id === item.pc_id;

                return (
                  <tr
                    key={item.pc_id}
                    className={`grid grid-cols-[auto_1fr_auto] items-center gap-x-2.5 gap-y-2 px-4 py-3.5 sm:table-row sm:p-0 transition-colors duration-100 ${
                      isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50/90'
                    }`}
                  >
                    <th
                      scope="row"
                      className="col-span-2 col-start-1 row-start-1 min-w-0 sm:table-cell sm:pl-4 sm:pr-2.5 sm:py-2.5 font-semibold text-slate-900 sm:align-middle sm:max-w-[180px]"
                    >
                      <span className="block text-[13px] sm:text-xs font-semibold leading-snug break-words">
                        {item.constituency}
                      </span>
                      <span className="block sm:hidden text-[11px] font-medium text-slate-600 mt-0.5 break-words">
                        {item.state}
                      </span>
                    </th>
                    <td className="hidden sm:table-cell px-2.5 py-2.5 text-slate-700 align-middle">
                      {item.state}
                    </td>
                    <td className="col-start-1 row-start-2 sm:table-cell sm:px-2.5 sm:py-2.5 font-bold text-slate-900 tabular-nums sm:align-middle whitespace-nowrap">
                      <span className="sm:hidden text-[11px] font-medium text-slate-500 mr-1">Score</span>
                      <span className="text-xs sm:text-xs">{item.risk_score ?? 'N/A'}</span>
                    </td>
                    <td className="col-start-2 row-start-2 justify-self-start sm:table-cell sm:px-2.5 sm:py-2.5 sm:align-middle">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${badgeClass}`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0 border border-black/15"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                        <span>{levelText}</span>
                      </span>
                    </td>
                    <td className="col-start-3 row-start-1 row-span-2 justify-self-end sm:table-cell sm:pl-2.5 sm:pr-4 sm:py-2.5 sm:text-right sm:align-middle">
                      <button
                        type="button"
                        onClick={() => onSelectConstituency?.(item)}
                        aria-pressed={isSelected}
                        aria-label={
                          isSelected
                            ? `Viewing risk details for ${item.constituency}, ${item.state}`
                            : `Inspect risk details for ${item.constituency}, ${item.state}`
                        }
                        className={`touch-target inline-flex items-center justify-center px-3.5 sm:px-3 py-2 sm:py-1.5 min-h-[36px] sm:min-h-[32px] rounded-lg sm:rounded-md border font-semibold text-xs transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#123b63] ${
                          isSelected
                            ? 'border-[#123b63] bg-[#123b63] text-white'
                            : 'border-[#123b63]/80 bg-white hover:bg-[#123b63] text-[#123b63] hover:text-white'
                        }`}
                      >
                        {isSelected ? 'Viewing' : 'Inspect'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Footer */}
      <nav
        aria-label="Constituency directory pagination"
        className="shrink-0 px-4 sm:px-5 py-3 bg-slate-50/95 border-t border-slate-200 flex items-center justify-between gap-3"
      >
        <button
          type="button"
          onClick={() => setPage((p) => Math.max(0, p - 1))}
          disabled={safePage === 0}
          aria-label="Go to previous constituency page"
          className="touch-target inline-flex items-center justify-center px-4 sm:px-3.5 py-2 sm:py-1.5 min-h-[38px] sm:min-h-[34px] rounded-lg sm:rounded-md border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none text-xs font-semibold transition-[background-color,transform] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123b63]"
        >
          Previous
        </button>
        <span className="text-xs sm:text-[11px] font-semibold text-slate-600 tabular-nums">
          {safePage + 1} / {totalPages}
        </span>
        <button
          type="button"
          onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          disabled={safePage >= totalPages - 1}
          aria-label="Go to next constituency page"
          className="touch-target inline-flex items-center justify-center px-4 sm:px-3.5 py-2 sm:py-1.5 min-h-[38px] sm:min-h-[34px] rounded-lg sm:rounded-md border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none text-xs font-semibold transition-[background-color,transform] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123b63]"
        >
          Next
        </button>
      </nav>
    </div>
  );
};

export default AccessibleConstituencyList;

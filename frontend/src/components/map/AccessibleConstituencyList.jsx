import React, { useMemo, useState, useEffect } from 'react';
import { riskData, getRiskLevel, getRiskColor } from '../../data/riskData';

const PAGE_SIZE = 8;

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

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const startIdx = safePage * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <div
      className="w-full h-full flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden"
      role="region"
      aria-label="Accessible constituency risk directory"
    >
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-xs">
        <p className="font-semibold text-slate-700" aria-live="polite">
          Showing {filtered.length === 0 ? 0 : startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, filtered.length)} of{' '}
          {filtered.length} constituencies
        </p>
        <span className="text-[11px] text-slate-600 font-medium">
          Page {safePage + 1} of {totalPages}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-slate-200">
        {pageItems.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-600">
            No constituencies match the active search or state filter.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <caption className="sr-only">
              Parliamentary constituencies filtered by search, state, and risk level
            </caption>
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-700">
              <tr>
                <th scope="col" className="px-3 py-2.5 font-bold">Constituency</th>
                <th scope="col" className="px-3 py-2.5 font-bold">State / UT</th>
                <th scope="col" className="px-3 py-2.5 font-bold">Score</th>
                <th scope="col" className="px-3 py-2.5 font-bold">Category</th>
                <th scope="col" className="px-3 py-2.5 font-bold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pageItems.map((item) => {
                const level = getRiskLevel(item.risk_score);
                const levelText = LEVEL_DISPLAY_LABELS[level] || level;
                const badgeClass = LEVEL_BADGE_STYLES[level] || LEVEL_BADGE_STYLES['No Data'];
                const color = getRiskColor(item.risk_score);
                const isSelected = selectedConstituency?.pc_id === item.pc_id;

                return (
                  <tr
                    key={item.pc_id}
                    className={isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'}
                  >
                    <td className="px-3 py-2.5 font-semibold text-slate-900">
                      {item.constituency}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {item.state}
                    </td>
                    <td className="px-3 py-2.5 font-bold text-slate-900 tabular-nums">
                      {item.risk_score ?? 'N/A'}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11px] font-semibold whitespace-nowrap ${badgeClass}`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0 border border-black/15"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                        <span>{levelText}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectConstituency?.(item)}
                        aria-pressed={isSelected}
                        aria-label={
                          isSelected
                            ? `Viewing risk details for ${item.constituency}, ${item.state}`
                            : `Inspect risk details for ${item.constituency}, ${item.state}`
                        }
                        className="px-2.5 py-1.5 min-h-[28px] rounded border border-[#123b63] bg-white hover:bg-[#123b63] text-[#123b63] hover:text-white font-semibold text-[11px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123b63]"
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

      <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setPage((p) => Math.max(0, p - 1))}
          disabled={safePage === 0}
          className="px-3 py-1.5 min-h-[30px] rounded border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123b63]"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          disabled={safePage >= totalPages - 1}
          className="px-3 py-1.5 min-h-[30px] rounded border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123b63]"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AccessibleConstituencyList;

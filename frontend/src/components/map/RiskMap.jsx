import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { MapContainer, GeoJSON, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, MotionConfig } from 'framer-motion';
import { getConstituencyData, getRiskColor, getRiskLevel } from '../../data/riskData';
import RiskLegend from './RiskLegend';
import ConstituencyPanel from './ConstituencyPanel';
import AccessibleConstituencyList from './AccessibleConstituencyList';
import { useGeoData } from '../../api/queries';

function getDeterministicAnimDelay(pcId) {
  const numeric = Number(pcId) || 0;
  return (((numeric % 29) + 29) % 29) / 29 * 0.45;
}

function getLevelBadgeClass(lvl) {
  const base = 'inline-block px-1.5 py-0.5 rounded text-[0.7rem] font-bold mt-1';
  switch (lvl) {
    case 'VERY LOW':
      return `${base} bg-green-100 text-green-900`;
    case 'LOW':
      return `${base} bg-green-200 text-green-900`;
    case 'MODERATE':
      return `${base} bg-yellow-200 text-yellow-900`;
    case 'HIGH':
      return `${base} bg-orange-200 text-orange-950`;
    case 'CRITICAL':
      return `${base} bg-red-200 text-red-900`;
    default:
      return `${base} bg-slate-100 text-slate-700`;
  }
}

/**
 * Builds a DOM node with safe textContent assignments so dataset-derived strings
 * cannot inject markup into Leaflet hover tooltips.
 */
function buildSafeTooltipNode({ pcName, stName, score, level }) {
  const container = document.createElement('div');
  container.className = 'font-sans';

  const titleEl = document.createElement('strong');
  titleEl.className = 'text-slate-900 text-base block';
  titleEl.textContent = pcName || 'Unknown Constituency';

  const stateEl = document.createElement('span');
  stateEl.className = 'text-xs text-slate-600 font-medium block';
  stateEl.textContent = stName || 'Unknown State';

  const bodyEl = document.createElement('div');
  bodyEl.className = 'mt-1.5 text-slate-700 text-sm';

  const scoreLabel = document.createTextNode('Risk Score: ');
  const scoreValue = document.createElement('strong');
  scoreValue.className = 'text-slate-900';
  scoreValue.textContent = score !== null && score !== undefined ? String(score) : 'No Data';

  const lineBreak = document.createElement('br');
  const levelLabel = document.createTextNode('Level: ');
  const levelBadge = document.createElement('span');
  levelBadge.className = getLevelBadgeClass(level);
  levelBadge.textContent = level || 'No Data';

  bodyEl.append(scoreLabel, scoreValue, lineBreak, levelLabel, levelBadge);
  container.append(titleEl, stateEl, bodyEl);
  return container;
}

const RiskMap = ({ searchTerm, filterState, filterRisk, setStatesList }) => {
  const { data: geoData, isLoading, isError, refetch } = useGeoData();
  const [selectedConstituency, setSelectedConstituency] = useState(null);
  const [hoveredRiskLevel, setHoveredRiskLevel] = useState(null);
  const [viewMode, setViewMode] = useState('map'); // 'map' | 'directory'
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  );

  const mapRef = useRef();
  const geoJsonRef = useRef();
  const indiaBoundsRef = useRef(null);
  const styleFeatureRef = useRef();
  const selectedConstituencyRef = useRef(selectedConstituency);

  const normalizedSearch = useMemo(() => (searchTerm || '').trim().toLowerCase(), [searchTerm]);

  const filtersRef = useRef({
    filterState,
    filterRisk,
    normalizedSearch,
    hoveredRiskLevel,
  });

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const initialZoom = isMobile ? 3.9 : 4.7;
  const initialCenter = useMemo(() => (isMobile ? [23.3, 83.5] : [23, 82.5]), [isMobile]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReducedMotion(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    selectedConstituencyRef.current = selectedConstituency;
  }, [selectedConstituency]);

  useEffect(() => {
    filtersRef.current = { filterState, filterRisk, normalizedSearch, hoveredRiskLevel };
  }, [filterState, filterRisk, normalizedSearch, hoveredRiskLevel]);

  const sortedStates = useMemo(() => {
    if (!geoData?.features) return [];
    const states = new Set();
    for (const feature of geoData.features) {
      if (feature.properties?.st_name) {
        states.add(feature.properties.st_name);
      }
    }
    return Array.from(states).sort();
  }, [geoData]);

  useEffect(() => {
    if (setStatesList && sortedStates.length > 0) {
      setStatesList(sortedStates);
    }
  }, [sortedStates, setStatesList]);

  const handleClosePanel = useCallback(() => {
    setSelectedConstituency(null);
    const map = mapRef.current;
    if (map) {
      if (indiaBoundsRef.current?.isValid?.() && typeof map.flyToBounds === 'function') {
        map.flyToBounds(indiaBoundsRef.current, {
          paddingTopLeft: [8, 8],
          paddingBottomRight: [8, 12],
          duration: prefersReducedMotion ? 0 : 0.8,
          animate: !prefersReducedMotion,
        });
      } else if (prefersReducedMotion && typeof map.setView === 'function') {
        map.setView(initialCenter, initialZoom, { animate: false });
      } else if (typeof map.flyTo === 'function') {
        map.flyTo(initialCenter, initialZoom, { duration: 0.8, easeLinearity: 0.25 });
      }
    }
  }, [initialCenter, initialZoom, prefersReducedMotion]);

  const handleSelectConstituencyRecord = useCallback(
    (record, targetLayer = null) => {
      setSelectedConstituency(record);
      const map = mapRef.current;
      if (map && targetLayer?.getBounds) {
        const isMobileView = typeof window !== 'undefined' && window.innerWidth < 768;
        const flyOptions = isMobileView
          ? { padding: [40, 40], maxZoom: 8, duration: prefersReducedMotion ? 0 : 0.8, animate: !prefersReducedMotion }
          : { paddingTopLeft: [40, 40], paddingBottomRight: [360, 40], maxZoom: 8.5, duration: prefersReducedMotion ? 0 : 0.8, animate: !prefersReducedMotion };
        map.flyToBounds(targetLayer.getBounds(), flyOptions);
      }
    },
    [prefersReducedMotion]
  );

  // Close panel and reset map when Escape is pressed
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && selectedConstituencyRef.current) {
        handleClosePanel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleClosePanel]);

  // Debounced resize handler keeps Leaflet canvas aligned cleanly
  useEffect(() => {
    let timeoutId;
    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.invalidateSize({ debounceMoveEvents: true });
        }
      }, 150);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Fit Leaflet viewport to the full India GeoJSON bounds once loaded so no edge is cropped
  useEffect(() => {
    if (viewMode !== 'map' || !geoData) return undefined;
    const id = setTimeout(() => {
      const map = mapRef.current;
      const group = geoJsonRef.current;
      if (
        map &&
        group &&
        typeof map.invalidateSize === 'function' &&
        typeof group.getBounds === 'function'
      ) {
        map.invalidateSize({ animate: false });
        const bounds = group.getBounds();
        if (bounds?.isValid?.()) {
          indiaBoundsRef.current = bounds;
          if (!selectedConstituencyRef.current && typeof map.fitBounds === 'function') {
            map.fitBounds(bounds, {
              paddingTopLeft: [8, 8],
              paddingBottomRight: [8, 12],
              animate: false,
            });
          }
        }
      }
    }, 60);
    return () => clearTimeout(id);
  }, [viewMode, geoData]);

  // Reset map selection when clicking on empty map background
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return undefined;

    const onMapClick = () => {
      if (selectedConstituencyRef.current) {
        handleClosePanel();
      }
    };

    map.on('click', onMapClick);
    return () => {
      map.off('click', onMapClick);
    };
  }, [handleClosePanel, viewMode, geoData]);

  const isFeatureExcluded = useCallback((feature, rLevel, activeFilters) => {
    if (activeFilters.filterState && feature.properties.st_name !== activeFilters.filterState) {
      return true;
    }
    if (activeFilters.filterRisk && activeFilters.filterRisk !== rLevel && activeFilters.filterRisk !== 'ALL') {
      return true;
    }
    if (activeFilters.hoveredRiskLevel && rLevel !== activeFilters.hoveredRiskLevel) {
      return true;
    }
    if (activeFilters.normalizedSearch) {
      const pcName = (feature.properties.pc_name || '').toLowerCase();
      if (!pcName.includes(activeFilters.normalizedSearch)) {
        return true;
      }
    }
    return false;
  }, []);

  const styleFeature = useCallback(
    (feature) => {
      const pcId = feature.properties.pc_id;
      const data = getConstituencyData(pcId);
      const score = data ? data.risk_score : null;
      const rLevel = data ? getRiskLevel(score) : 'No Data';
      const color = getRiskColor(score);

      const excluded = isFeatureExcluded(feature, rLevel, {
        filterState,
        filterRisk,
        normalizedSearch,
        hoveredRiskLevel,
      });

      const isSelected = Boolean(selectedConstituency && selectedConstituency.pc_id === pcId);
      const isDimmed = excluded || Boolean(selectedConstituency && !isSelected);
      const animDelay = prefersReducedMotion ? 0 : getDeterministicAnimDelay(pcId);

      let baseClass = '';
      if (!prefersReducedMotion && !isDimmed && !isSelected) {
        baseClass = rLevel === 'CRITICAL' ? 'map-path-critical' : 'map-path-load';
      }

      if (isSelected) {
        return {
          fillColor: color,
          weight: 2.5,
          opacity: 1,
          color: '#0f172a',
          fillOpacity: 1,
          className: `${baseClass} ${pcId} map-feature-selected`.trim(),
          style: prefersReducedMotion ? undefined : { animationDelay: `${animDelay}s` },
        };
      }

      return {
        fillColor: color,
        weight: 0.5,
        opacity: isDimmed ? 0.2 : 1,
        color: 'white',
        fillOpacity: isDimmed ? 0.15 : 0.9,
        className: `${baseClass} ${pcId}`.trim(),
        style: prefersReducedMotion ? undefined : { animationDelay: `${animDelay}s` },
      };
    },
    [filterState, filterRisk, normalizedSearch, hoveredRiskLevel, selectedConstituency, prefersReducedMotion, isFeatureExcluded]
  );

  useEffect(() => {
    styleFeatureRef.current = styleFeature;
  }, [styleFeature]);

  const onEachFeature = useCallback(
    (feature, layer) => {
      const pcId = feature.properties.pc_id;
      const pcName = feature.properties.pc_name;
      const stName = feature.properties.st_name;
      const data = getConstituencyData(pcId);

      const score = data ? data.risk_score : null;
      const level = data ? getRiskLevel(data.risk_score) : 'No Data';

      layer.bindTooltip(
        () => buildSafeTooltipNode({ pcName, stName, score, level }),
        {
          sticky: true,
          className: '!bg-white/95 !border-0 !rounded-lg !shadow-md !px-4 !py-3 before:!hidden',
        }
      );

      layer.on({
        mouseover: (e) => {
          const targetLayer = e.target;
          const currentFilters = filtersRef.current;
          const currentSelected = selectedConstituencyRef.current;
          const currentData = getConstituencyData(pcId);
          const currentLevel = currentData ? getRiskLevel(currentData.risk_score) : 'No Data';

          if (isFeatureExcluded(feature, currentLevel, currentFilters)) return;
          if (currentSelected && currentSelected.pc_id === pcId) return;

          targetLayer.setStyle({
            weight: 2,
            color: '#334155',
            fillOpacity: 0.9,
            opacity: 1,
          });
          targetLayer.bringToFront();
        },
        mouseout: (e) => {
          if (styleFeatureRef.current) {
            e.target.setStyle(styleFeatureRef.current(e.target.feature));
          }
        },
        click: (e) => {
          L.DomEvent.stopPropagation(e);
          const currentFilters = filtersRef.current;
          const currentData = getConstituencyData(pcId);
          const currentLevel = currentData ? getRiskLevel(currentData.risk_score) : 'No Data';

          if (isFeatureExcluded(feature, currentLevel, currentFilters)) return;

          handleSelectConstituencyRecord(
            currentData || {
              pc_id: pcId,
              pc_name: pcName,
              st_name: stName,
            },
            e.target
          );
        },
      });
    },
    [handleSelectConstituencyRecord, isFeatureExcluded]
  );

  // Batch-update Leaflet path styles without remounting the 543-feature GeoJSON layer
  useEffect(() => {
    const group = geoJsonRef.current;
    if (!group || !styleFeatureRef.current) return;

    let selectedLayer = null;
    group.eachLayer((layer) => {
      if (!layer.feature) return;
      const intendedStyle = styleFeatureRef.current(layer.feature);
      layer.setStyle(intendedStyle);
      if (selectedConstituency && selectedConstituency.pc_id === layer.feature.properties.pc_id) {
        selectedLayer = layer;
      }
    });
    if (selectedLayer) {
      selectedLayer.bringToFront();
    }
  }, [filterState, filterRisk, normalizedSearch, hoveredRiskLevel, selectedConstituency, viewMode, geoData]);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="w-full flex-1 min-h-0 h-full relative flex flex-col"
      >
        {/* Top Mode Switcher Bar — Positioned cleanly above the map canvas & list viewport */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 pb-2.5">
          <div
            className="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1 shadow-xs"
            role="group"
            aria-label="Constituency explorer view mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-pressed={viewMode === 'map'}
              className={`touch-target px-3 py-1.5 min-h-[32px] rounded-md text-xs font-semibold transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123b63] ${
                viewMode === 'map'
                  ? 'bg-[#123b63] text-white shadow-2xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              Map View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('directory')}
              aria-pressed={viewMode === 'directory'}
              className={`touch-target px-3 py-1.5 min-h-[32px] rounded-md text-xs font-semibold transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123b63] ${
                viewMode === 'directory'
                  ? 'bg-[#123b63] text-white shadow-2xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              Accessible List
            </button>
          </div>
          <span className="hidden sm:inline text-[11px] text-slate-600 font-medium">
            {viewMode === 'map'
              ? 'Select a constituency on the map to inspect risk'
              : 'Keyboard-navigable constituency risk directory'}
          </span>
        </div>

        {/* Explorer Content Viewport (Map or Accessible Directory + Details Panel) */}
        <div className="flex-1 min-h-0 relative flex flex-col">
          {viewMode === 'directory' ? (
            <AccessibleConstituencyList
              searchTerm={searchTerm}
              filterState={filterState}
              filterRisk={filterRisk}
              hoveredRiskLevel={hoveredRiskLevel}
              selectedConstituency={selectedConstituency}
              onSelectConstituency={(item) => setSelectedConstituency(item)}
            />
          ) : (
            <div className="relative w-full h-[420px] sm:h-[500px] lg:h-auto lg:flex-1 overflow-hidden">
              {isLoading && (
                <div
                  role="status"
                  aria-live="polite"
                  className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-700"
                >
                  <div className="w-7 h-7 border-2 border-[#123b63] border-t-transparent rounded-full animate-spin motion-reduce:animate-none" />
                  <p className="text-xs font-medium mt-3">Loading constituency boundaries...</p>
                </div>
              )}

              {isError && !geoData && (
                <div
                  role="alert"
                  className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-700 p-6 text-center"
                >
                  <p className="text-sm font-semibold text-slate-900">Unable to load constituency boundary map</p>
                  <p className="text-xs text-slate-600 mt-1 mb-3">
                    You can switch to the Accessible List above or retry fetching the geospatial boundaries.
                  </p>
                  <button
                    type="button"
                    onClick={() => refetch()}
                    className="px-3.5 py-2 rounded-lg bg-[#123b63] text-white text-xs font-semibold hover:bg-[#0c2a47] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123b63]"
                  >
                    Retry Loading Map
                  </button>
                </div>
              )}

              {!isLoading && !isError && (
                <>
                  <MapContainer
                    center={initialCenter}
                    zoom={initialZoom}
                    zoomSnap={0.1}
                    zoomDelta={0.2}
                    style={{ height: '100%', width: '100%', background: 'transparent' }}
                    zoomControl={false}
                    attributionControl={false}
                    preferCanvas={true}
                    ref={mapRef}
                  >
                    <ZoomControl position="bottomleft" />

                    {geoData && (
                      <GeoJSON
                        key="india-geojson"
                        data={geoData}
                        style={styleFeature}
                        onEachFeature={onEachFeature}
                        ref={geoJsonRef}
                      />
                    )}
                  </MapContainer>

                  <RiskLegend
                    onHoverLevel={setHoveredRiskLevel}
                    hoveredRiskLevel={hoveredRiskLevel}
                  />
                </>
              )}
            </div>
          )}

          {selectedConstituency && (
            <ConstituencyPanel
              data={selectedConstituency}
              onClose={handleClosePanel}
            />
          )}
        </div>
      </motion.div>
    </MotionConfig>
  );
};

export default RiskMap;

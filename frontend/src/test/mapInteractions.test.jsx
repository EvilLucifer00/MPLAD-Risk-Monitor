import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AccessibleConstituencyList, {
  filterConstituencyRecords,
} from '../components/map/AccessibleConstituencyList';
import ConstituencyPanel from '../components/map/ConstituencyPanel';
import RiskLegend from '../components/map/RiskLegend';
import RiskMap from '../components/map/RiskMap';
import { riskData } from '../data/riskData';

vi.mock('../api/queries', () => ({
  useGeoData: () => ({
    data: {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: { pc_id: 2914, pc_name: 'SHIMOGA', st_name: 'KARNATAKA' },
          geometry: { type: 'Polygon', coordinates: [[[75, 14], [76, 14], [76, 15], [75, 14]]] },
        },
        {
          type: 'Feature',
          properties: { pc_id: 3201, pc_name: 'KASARAGOD', st_name: 'KERALA' },
          geometry: { type: 'Polygon', coordinates: [[[74, 12], [75, 12], [75, 13], [74, 12]]] },
        },
      ],
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }) => <div data-testid="mock-leaflet-map">{children}</div>,
  GeoJSON: () => <div data-testid="mock-geojson-layer" />,
  ZoomControl: () => <div data-testid="mock-zoom-control" />,
}));

describe('Map Filters, Accessible Directory, Legend & Details Panel', () => {
  beforeEach(() => {
    window.innerWidth = 1280;
  });

  it('filters constituency records accurately by search term, state, and risk category', () => {
    const byState = filterConstituencyRecords(riskData, { filterState: 'KERALA' });
    expect(byState.length).toBeGreaterThan(0);
    expect(byState.every((r) => r.state === 'KERALA')).toBe(true);

    const byRisk = filterConstituencyRecords(riskData, { filterRisk: 'CRITICAL' });
    expect(byRisk.length).toBeGreaterThan(0);
    expect(byRisk.every((r) => r.risk_score >= 80)).toBe(true);

    const bySearch = filterConstituencyRecords(riskData, { searchTerm: 'SHIMOGA' });
    expect(bySearch.some((r) => r.pc_id === 2914)).toBe(true);
  });

  it('renders paginated accessible directory table and selects a constituency via button click', () => {
    const onSelect = vi.fn();
    render(
      <AccessibleConstituencyList
        searchTerm="SHIMOGA"
        onSelectConstituency={onSelect}
      />
    );

    expect(screen.getByText('SHIMOGA')).toBeInTheDocument();
    const inspectBtn = screen.getByRole('button', { name: /Inspect risk details for SHIMOGA/i });
    fireEvent.click(inspectBtn);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0].pc_id).toBe(2914);
  });

  it('renders ConstituencyPanel safely when metrics are missing and supports close callback', () => {
    const onClose = vi.fn();
    render(
      <ConstituencyPanel
        data={{ pc_id: 9999, pc_name: 'TEST SEAT', st_name: 'TEST STATE' }}
        onClose={onClose}
      />
    );

    expect(screen.getAllByText('TEST SEAT').length).toBeGreaterThan(0);
    expect(screen.getAllByText('N/A').length).toBeGreaterThan(0);
    expect(screen.getAllByText('No Data').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Close constituency details panel/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('displays explicit textual risk tier labels on RiskLegend controls and toggles press state', () => {
    const onHoverLevel = vi.fn();
    render(<RiskLegend hoveredRiskLevel="HIGH" onHoverLevel={onHoverLevel} />);

    const highBtn = screen.getByRole('button', { name: /Highlight 60–79 High/i });
    expect(highBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('0–19 Very Low')).toBeInTheDocument();
    expect(screen.getByText('80–100 Critical')).toBeInTheDocument();

    fireEvent.click(highBtn);
    expect(onHoverLevel).toHaveBeenCalledWith(null);
  });

  it('switches cleanly between Visual Map and Accessible List, opens panel, and closes on Escape', () => {
    const setStatesList = vi.fn();
    render(<RiskMap searchTerm="" filterState="" filterRisk="" setStatesList={setStatesList} />);

    expect(setStatesList).toHaveBeenCalledWith(['KARNATAKA', 'KERALA']);
    expect(screen.getByTestId('mock-leaflet-map')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Accessible List' }));
    expect(screen.getByRole('region', { name: /Accessible constituency risk directory/i })).toBeInTheDocument();

    const inspectBtn = screen.getByRole('button', { name: /Inspect risk details for SHIMOGA/i });
    fireEvent.click(inspectBtn);

    expect(
      screen.getByRole('region', { name: /Constituency Risk Details: SHIMOGA/i })
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByRole('region', { name: /Constituency Risk Details: SHIMOGA/i })
    ).not.toBeInTheDocument();
  });

  it('shows 10 items per page on desktop and 5 items per page on mobile viewports', () => {
    window.innerWidth = 1280;
    const { unmount } = render(<AccessibleConstituencyList />);
    expect(screen.getByText(/Showing 1–10 of/i)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Inspect risk details for/i })).toHaveLength(10);
    unmount();

    window.innerWidth = 390;
    render(<AccessibleConstituencyList />);
    expect(screen.getByText(/Showing 1–5 of/i)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Inspect risk details for/i })).toHaveLength(5);
  });
});

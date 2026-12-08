import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { getConstituencyData, riskDataMap } from '../data/riskData';

const geoPath = path.resolve(
  __dirname,
  '../../public/data/india_constituencies_simplified.geojson'
);

function assertValidRing(ring) {
  expect(Array.isArray(ring)).toBe(true);
  expect(ring.length).toBeGreaterThanOrEqual(4);
  const first = ring[0];
  const last = ring[ring.length - 1];
  expect(first[0]).toBe(last[0]);
  expect(first[1]).toBe(last[1]);

  for (const pt of ring) {
    expect(Number.isFinite(pt[0])).toBe(true);
    expect(Number.isFinite(pt[1])).toBe(true);
    expect(pt[0]).toBeGreaterThanOrEqual(68);
    expect(pt[0]).toBeLessThanOrEqual(98);
    expect(pt[1]).toBeGreaterThanOrEqual(6);
    expect(pt[1]).toBeLessThanOrEqual(38);
  }
}

describe('Parliamentary Constituency GeoJSON Integrity', () => {
  const geoData = JSON.parse(fs.readFileSync(geoPath, 'utf8'));

  it('contains exactly 543 unique constituency features with required non-empty properties', () => {
    expect(geoData.type).toBe('FeatureCollection');
    expect(Array.isArray(geoData.features)).toBe(true);
    expect(geoData.features).toHaveLength(543);

    const seenIds = new Set();
    for (const feature of geoData.features) {
      const props = feature.properties;
      expect(props).toBeTruthy();
      expect(typeof props.pc_id).toBe('number');
      expect(seenIds.has(props.pc_id)).toBe(false);
      seenIds.add(props.pc_id);

      expect(typeof props.pc_name).toBe('string');
      expect(props.pc_name.trim().length).toBeGreaterThan(0);

      expect(typeof props.st_name).toBe('string');
      expect(props.st_name.trim().length).toBeGreaterThan(0);

      // Unused st_code property stripped during optimization
      expect(props.st_code).toBeUndefined();
    }

    expect(seenIds.size).toBe(543);
  });

  it('has valid Polygon / MultiPolygon geometries with closed rings within India bounds', () => {
    for (const feature of geoData.features) {
      const { type, coordinates } = feature.geometry;
      expect(['Polygon', 'MultiPolygon']).toContain(type);
      if (type === 'Polygon') {
        expect(coordinates.length).toBeGreaterThanOrEqual(1);
        for (const ring of coordinates) {
          assertValidRing(ring);
        }
      } else {
        expect(coordinates.length).toBeGreaterThanOrEqual(1);
        for (const polygon of coordinates) {
          expect(polygon.length).toBeGreaterThanOrEqual(1);
          for (const ring of polygon) {
            assertValidRing(ring);
          }
        }
      }
    }
  });

  it('maps GeoJSON pc_id values to constituency risk data and handles missing IDs safely', () => {
    expect(riskDataMap.size).toBe(543);
    for (const feature of geoData.features) {
      const mapped = getConstituencyData(feature.properties.pc_id);
      expect(mapped).not.toBeNull();
      expect(mapped.pc_id).toBe(feature.properties.pc_id);
    }

    expect(getConstituencyData(-99999)).toBeNull();
    expect(getConstituencyData(undefined)).toBeNull();
    expect(getConstituencyData(null)).toBeNull();
  });
});

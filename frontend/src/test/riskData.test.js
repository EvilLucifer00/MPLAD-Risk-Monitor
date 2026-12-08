import { describe, it, expect } from 'vitest';
import { getRiskLevel, getRiskColor, getRiskScore, getConstituencyData } from '../data/riskData';

describe('Risk Scoring & Threshold Classification (0–100 Scale)', () => {
  it.each([
    [0, 'VERY LOW', '#22C55E'],
    [19, 'VERY LOW', '#22C55E'],
    [20, 'LOW', '#86EFAC'],
    [39, 'LOW', '#86EFAC'],
    [40, 'MODERATE', '#FACC15'],
    [59, 'MODERATE', '#FACC15'],
    [60, 'HIGH', '#F97316'],
    [79, 'HIGH', '#F97316'],
    [80, 'CRITICAL', '#EF4444'],
    [100, 'CRITICAL', '#EF4444'],
    [null, 'No Data', '#9CA3AF'],
    [undefined, 'No Data', '#9CA3AF'],
  ])('classifies score %s as %s (%s)', (score, expectedLevel, expectedColor) => {
    expect(getRiskLevel(score)).toBe(expectedLevel);
    expect(getRiskColor(score)).toBe(expectedColor);
  });

  it('returns null risk score when constituency ID is absent or unknown', () => {
    expect(getConstituencyData('invalid-id')).toBeNull();
    expect(getRiskScore(-1)).toBeNull();
  });
});

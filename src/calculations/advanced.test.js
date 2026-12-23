import { describe, expect, it } from 'vitest';
import { brokerageEstimate, returnMetrics, weightedAverageCost } from './advanced';

describe('independent Advanced Financial Tools fixtures', () => {
  it('calculates total and annualized ROI from independently compounded values', () => {
    const result = returnMetrics(1000000, 1210000, 2);
    expect(result.gain).toBe(210000);
    expect(result.totalROIPercent).toBeCloseTo(21, 12);
    expect(result.annualizedROIPercent).toBeCloseTo(10, 10);
    expect(returnMetrics(100, 121, 0.5).annualizedROIPercent).toBeCloseTo(46.41, 8);
    expect(returnMetrics(100, 0, 5).annualizedROIPercent).toBe(-100);
    expect(Number.isFinite(returnMetrics(100, 110, 100).annualizedROIPercent)).toBe(true);
    expect(() => returnMetrics('', 100, 1)).toThrow(/required/);
    expect(() => returnMetrics(0, 100, 1)).toThrow(/greater than zero/);
    expect(() => returnMetrics(100, 100, 0)).toThrow(/Duration/);
    expect(() => returnMetrics(100, 110, 101)).toThrow(/100 years/);
    expect(() => returnMetrics(-1, 100, 1)).toThrow(/non-negative/);
    expect(() => returnMetrics(1e-300, 1e308, 1)).toThrow(/numeric range/);
  });

  it('calculates weighted average price without mutating order inputs', () => {
    const orders = [{ q: 50, p: 1200 }, { q: 30, p: 1050 }];
    const result = weightedAverageCost(orders);
    expect(result.totalQuantity).toBe(80);
    expect(result.totalCost).toBe(91500);
    expect(result.averagePrice).toBe(1143.75);
    expect(orders).toEqual([{ q: 50, p: 1200 }, { q: 30, p: 1050 }]);
    expect(weightedAverageCost([{ q: 0, p: 12.5 }]).averagePrice).toBeNull();
    expect(weightedAverageCost([{ q: 2.5, p: 10.2 }, { q: 1.5, p: 12 }]).averagePrice).toBeCloseTo(10.875, 12);
    expect(() => weightedAverageCost([{ q: '', p: 10 }])).toThrow(/required/);
    expect(() => weightedAverageCost([{ q: -1, p: 10 }])).toThrow(/non-negative/);
  });

  it('estimates gross and net brokerage P&L from explicitly entered rates', () => {
    const result = brokerageEstimate(100, 110, 10, 0.1, 0.5);
    expect(result.buyTurnover).toBe(1000);
    expect(result.sellTurnover).toBe(1100);
    expect(result.turnover).toBe(2100);
    expect(result.grossProfitLoss).toBe(100);
    expect(result.brokerage).toBeCloseTo(2.1, 12);
    expect(result.additionalCosts).toBeCloseTo(10.5, 12);
    expect(result.netProfitLoss).toBeCloseTo(87.4, 12);
    expect(brokerageEstimate(110, 100, 10).netProfitLoss).toBe(-100);
    expect(brokerageEstimate(10, 20, 0).netProfitLoss).toBe(0);
    expect(() => brokerageEstimate(1, 2, 3, -1, 0)).toThrow(/non-negative/);
    expect(() => brokerageEstimate('', 2, 3)).toThrow(/required/);
    expect(() => brokerageEstimate(1, 2, 3, 101, 0)).toThrow(/must not exceed/);
    expect(() => brokerageEstimate(1e308, 1e308, 1e308)).toThrow(/numeric range/);
  });
});

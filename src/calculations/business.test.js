import { describe, expect, it } from 'vitest';
import { breakEven, profitAndLoss, workingCapital } from './business';

describe('independent Business calculator fixtures', () => {
  it('calculates gross and operating profit and margins without inventing tax', () => {
    expect(profitAndLoss(1000000, 600000, 250000)).toEqual({ revenue: 1000000, costOfGoodsSold: 600000, operatingExpenses: 250000, grossProfit: 400000, operatingProfit: 150000, grossMarginPercent: 40, operatingMarginPercent: 15 });
    expect(profitAndLoss(0, 20.5, 10.25)).toEqual({ revenue: 0, costOfGoodsSold: 20.5, operatingExpenses: 10.25, grossProfit: -20.5, operatingProfit: -30.75, grossMarginPercent: 0, operatingMarginPercent: 0 });
    expect(profitAndLoss(1000000000.5, 250000000.25, 125000000.1).operatingProfit).toBeCloseTo(625000000.15, 6);
    expect(() => profitAndLoss(-1, 0, 0)).toThrow();
    expect(() => profitAndLoss(1, Number.NaN, 0)).toThrow();
  });

  it('calculates break-even contribution, whole units and revenue, including non-positive contribution', () => {
    expect(breakEven(400000, 1200, 700)).toEqual({ fixedCosts: 400000, sellingPricePerUnit: 1200, variableCostPerUnit: 700, contributionPerUnit: 500, breakEvenUnits: 800, breakEvenRevenue: 960000 });
    expect(breakEven(101, 10, 3).breakEvenUnits).toBe(15);
    expect(breakEven(0, 10, 3).breakEvenUnits).toBe(0);
    expect(breakEven(100, 10, 10).breakEvenUnits).toBeNull();
    expect(breakEven(100, 10, 11).breakEvenRevenue).toBeNull();
    expect(() => breakEven(-1, 10, 2)).toThrow();
  });

  it('calculates working capital and a finite current ratio without division by zero', () => {
    expect(workingCapital(450000, 150000)).toEqual({ currentAssets: 450000, currentLiabilities: 150000, netWorkingCapital: 300000, currentRatio: 3 });
    expect(workingCapital(100.5, 0)).toEqual({ currentAssets: 100.5, currentLiabilities: 0, netWorkingCapital: 100.5, currentRatio: null });
    expect(workingCapital(0, 100).netWorkingCapital).toBe(-100);
    expect(() => workingCapital(-1, 0)).toThrow();
  });
});

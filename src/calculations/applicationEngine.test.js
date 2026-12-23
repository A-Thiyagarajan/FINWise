import { describe, expect, it } from 'vitest';
import {
  calcAmortization, calcCAGR, calcEMI, calcFlatVsReducing, calcGST, calcHRA,
  calcEPF, calcLoanEligibility, calcLumpsum, calcNPS, calcPrepayment, calcRD, calcSIP, calcSWP,
} from '../App';

describe('calculator application engine regression cases', () => {
  it('matches the 10 lakh, 12 percent, 120 month EMI reference', () => {
    expect(calcEMI(1000000, 12, 120).emi).toBeCloseTo(14347.09, 2);
  });

  it('handles zero-interest EMI and zero principal', () => {
    expect(calcEMI(120000, 0, 12).emi).toBe(10000);
    expect(calcEMI(0, 12, 12).totalPayment).toBe(0);
  });

  it('amortizes to zero and reconciles principal and payment totals', () => {
    const result = calcAmortization(100000, 12, 12);
    expect(result.monthly).toHaveLength(12);
    expect(result.monthly.at(-1).closingBalance).toBe(0);
    expect(result.monthly.reduce((sum, row) => sum + row.principal, 0)).toBeCloseTo(100000, 6);
    expect(result.monthly.reduce((sum, row) => sum + row.emi, 0)).toBeCloseTo(result.monthly.reduce((sum, row) => sum + row.principal + row.interest, 0), 6);
  });

  it('calculates prepayment savings and shortens repayment time', () => {
    const result = calcPrepayment(1000000, 12, 120, 5000, 0, 0);
    expect(result.newMonths).toBeLessThan(120);
    expect(result.netInterestSaved).toBeGreaterThan(0);
  });

  it('converts flat interest to a higher reducing APR than the quoted flat rate', () => {
    const result = calcFlatVsReducing(100000, 12, 12);
    expect(result.flatInterest).toBe(12000);
    expect(result.effectiveReducingRate).toBeGreaterThan(12);
    expect(result.reducingInterest).toBeLessThan(result.flatInterest);
  });

  it('computes loan eligibility from an FOIR EMI budget at zero rate', () => {
    const result = calcLoanEligibility(120000, 10000, 0, 10, 0.5);
    expect(result.maxEMI).toBe(50000);
    expect(result.eligiblePrincipal).toBe(6000000);
  });

  it('calculates zero-return and 12 percent SIP projections', () => {
    expect(calcSIP(1000, 0, 1).maturityValue).toBe(12000);
    expect(calcSIP(1000, 12, 1).maturityValue).toBeCloseTo(12809.33, 2);
  });

  it('compounds a two-year annual lumpsum to 12,100', () => {
    expect(calcLumpsum(10000, 10, 2, 1).maturityValue).toBeCloseTo(12100, 8);
  });

  it('withdraws a zero-return SWP until the corpus is exhausted', () => {
    const result = calcSWP(12000, 1000, 0, 1);
    expect(result.withdrawn).toBe(12000);
    expect(result.remaining).toBe(0);
    expect(result.exhaustedMonth).toBe(12);
  });

  it('calculates zero-rate recurring deposits', () => {
    expect(calcRD(1000, 0, 5).maturityValue).toBe(60000);
  });

  it('compares NPS lump sum and annuity portions', () => {
    const result = calcNPS(1000, 59, 60, 0, 40);
    expect(result.totalInvested).toBe(12000);
    expect(result.annCorpus).toBe(4800);
    expect(result.lumpSum).toBe(7200);
    expect(result.estPension).toBe(24);
  });

  it('separates the employer EPS share from EPF and credits interest annually on monthly balances', () => {
    const result = calcEPF(55000, 12, 12, 0, 12, 1);
    expect(result.totalInvested).toBeCloseTo(143406, 8); // 12 months × (₹6,600 employee + ₹5,350.50 employer EPF)
    expect(result.epsContributions).toBeCloseTo(14994, 8); // 12 months × min(₹6,600, ₹15,000 × 8.33%)
    expect(result.maturityValue).toBeCloseTo(151293.33, 2); // monthly running balance interest, credited once at year end
  });

  it('calculates CAGR for a 21 percent two-year gain', () => {
    expect(calcCAGR(100, 121, 2).cagr).toBeCloseTo(10, 8);
  });

  it('calculates exclusive and inclusive GST and component splits', () => {
    const exclusive = calcGST(10000, 18, 'exclusive');
    expect(exclusive.gst).toBe(1800);
    expect(exclusive.total).toBe(11800);
    const inclusive = calcGST(11800, 18, 'inclusive');
    expect(inclusive.base).toBeCloseTo(10000, 8);
    expect(inclusive.cgst + inclusive.sgst).toBeCloseTo(1800, 8);
  });

  it('uses the HRA least-of-three exemption rule', () => {
    const result = calcHRA(600000, 240000, 300000, true);
    expect(result.exempt).toBe(240000);
    expect(result.taxable).toBe(0);
  });
});

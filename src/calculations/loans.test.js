import { describe, expect, it } from 'vitest';
import {
  calcBalanceTransfer, calcEMI, calcFlatVsReducing, calcLoanEligibility, calcLoanRefinancing,
  calcPrepayment,
  calcPartPayment, calcReverseEMI,
} from '../App';

const independentEmi = (principal, annualPercent, months) => {
  const monthlyRate = annualPercent / 1200;
  return monthlyRate === 0 ? principal / months : principal * monthlyRate / (1 - (1 + monthlyRate) ** -months);
};

const inr = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

const standardLoanRoutes = [
  ['emi', 'Personal Loan EMI', 1200000, 10.5, 5, 25792.68045374],
  ['home-loan', 'Home Loan EMI', 5000000, 8.5, 20, 43391.16166828],
  ['car-loan', 'Car Loan EMI', 900000, 9.2, 5, 18770.00045930],
  ['bike-loan', 'Bike Loan EMI', 120000, 13.9, 3, 4095.48969510],
  ['education-loan', 'Education Loan', 2500000, 9.5, 10, 32349.38939019],
  ['gold-loan', 'Gold Loan EMI', 800000, 12, 3, 26571.44785028],
  ['business-loan', 'Business Loan EMI', 3000000, 14.5, 7, 57051.91267745],
  ['mortgage', 'Mortgage Calculator', 4200000, 8.8, 15, 42100.94969004],
];

describe('loan formula verification against independent annuity math', () => {
  it.each(standardLoanRoutes)('%s: calculates its own reducing-balance default EMI', (id, name, principal, rate, years, expected) => {
    const actual = calcEMI(principal, rate, years * 12).emi;
    expect(actual).toBeCloseTo(expected, 6);
    expect(actual).toBeCloseTo(independentEmi(principal, rate, years * 12), 8);
    expect(name).toBeTruthy();
  });

  it('handles zero interest, decimal rate and very large principal', () => {
    expect(calcEMI(120000, 0, 12).emi).toBe(10000);
    expect(calcEMI(1000000, 10.75, 36).emi).toBeCloseTo(independentEmi(1000000, 10.75, 36), 8);
    expect(calcEMI(1000000000, 30, 420).emi).toBeCloseTo(independentEmi(1000000000, 30, 420), 6);
    expect(Number.isFinite(calcEMI(1000000000, 10000, 420).emi)).toBe(true);
  });

  it('rejects missing and negative principal/rate values and invalid tenure instead of coercing them', () => {
    expect(() => calcEMI('', 10, 60)).toThrow(/Principal is required/);
    expect(() => calcEMI(-1, 10, 60)).toThrow(/Principal/);
    expect(() => calcEMI(1000, -1, 60)).toThrow(/interest rate/);
    expect(() => calcEMI(1000, 10, 0)).toThrow(/Tenure/);
    expect(() => calcEMI(1000, 10, 12.5)).toThrow(/whole/);
    expect(() => calcReverseEMI(1000, 10, Number.NaN)).toThrow(/finite/);
    expect(() => calcPartPayment(100000, 10, 12, 10000, 13)).toThrow(/must not exceed/);
  });

  it('computes loan eligibility as the present value of the affordable EMI annuity', () => {
    const eligible = calcLoanEligibility(120000, 10000, 10, 20, 0.5);
    const budget = 120000 * 0.5 - 10000;
    const expected = budget * (1 - (1 + 10 / 1200) ** -240) / (10 / 1200);
    expect(eligible.maxEMI).toBe(budget);
    expect(eligible.eligiblePrincipal).toBeCloseTo(expected, 8);
  });

  it('calculates accelerated repayment savings by independently simulating each installment', () => {
    const principal = 1200000;
    const annualRate = 10.5;
    const months = 60;
    const payment = independentEmi(principal, annualRate, months);
    let balance = principal;
    let revisedInterest = 0;
    let elapsed = 0;
    for (let month = 1; month <= months && balance > 0.005; month += 1) {
      const interest = balance * annualRate / 1200;
      balance -= Math.min(balance, payment + 5000 - interest);
      revisedInterest += interest;
      elapsed = month;
    }
    const baseInterest = payment * months - principal;
    const result = calcPrepayment(principal, annualRate, months, 5000, 0, 0);
    expect(result.newInterest).toBeCloseTo(revisedInterest, 6);
    expect(result.netInterestSaved).toBeCloseTo(baseInterest - revisedInterest, 6);
    expect(result.newMonths).toBe(elapsed);
  });

  it('converts a 10.5% flat five-year quote into an independently solved reducing APR', () => {
    const result = calcFlatVsReducing(1200000, 10.5, 60);
    const flatMonthlyPayment = (1200000 + 1200000 * 0.105 * 5) / 60;
    let low = 0;
    let high = 36.75;
    for (let i = 0; i < 100; i += 1) {
      const mid = (low + high) / 2;
      if (independentEmi(1200000, mid, 60) < flatMonthlyPayment) low = mid;
      else high = mid;
    }
    expect(result.flatEMI).toBeCloseTo(flatMonthlyPayment, 8);
    expect(result.effectiveReducingRate).toBeCloseTo((low + high) / 2, 8);
    expect(result.effectiveReducingRate).toBeCloseTo(18.0427088305, 8);
  });

  it('inverts EMI correctly at zero and positive rates', () => {
    expect(calcReverseEMI(25000, 0, 60).principal).toBe(1500000);
    expect(calcReverseEMI(25000, 10.5, 60).principal).toBeCloseTo(1163120.67889977, 7);
  });

  it('compares balance transfer cost at the same remaining term, including fee', () => {
    const result = calcBalanceTransfer(1200000, 10.5, 8.5, 60, 5000);
    const oldCost = independentEmi(1200000, 10.5, 60) * 60;
    const expectedNewCost = independentEmi(1200000, 8.5, 60) * 60 + 5000;
    expect(result.currentEMI).toBeCloseTo(25792.68045374, 6);
    expect(result.proposedEMI).toBeCloseTo(24619.83759246, 6);
    expect(result.netSavings).toBeCloseTo(oldCost - expectedNewCost, 6);
    expect(result.netSavings).toBeCloseTo(65370.57167676, 6);
  });

  it('compares refinancing over its new tenure and includes switching fee', () => {
    const result = calcLoanRefinancing(1200000, 10.5, 9.5, 60, 60, 5000);
    const expected = independentEmi(1200000, 10.5, 60) * 60 - independentEmi(1200000, 9.5, 60) * 60 - 5000;
    expect(result.netSavings).toBeCloseTo(expected, 6);
    expect(result.netSavings).toBeCloseTo(30426.81292492, 6);
  });

  it('calculates a one-time part payment after the selected regular installment', () => {
    const principal = 1200000;
    const rate = 10.5;
    const months = 60;
    const monthlyRate = rate / 1200;
    const payment = independentEmi(principal, rate, months);
    let balance = principal;
    let referenceInterest = 0;
    for (let month = 1; month <= months && balance > 0.005; month += 1) {
      const interest = balance * monthlyRate;
      const principalPaid = Math.min(balance, payment - interest);
      balance -= principalPaid;
      referenceInterest += interest;
      if (month === 12) balance -= Math.min(100000, balance);
    }
    const originalInterest = (payment * months) - principal;
    const result = calcPartPayment(principal, rate, months, 100000, 12, 0);
    expect(result.paymentAmount).toBe(100000);
    expect(result.newInterest).toBeCloseTo(referenceInterest, 6);
    expect(result.netInterestSaved).toBeCloseTo(originalInterest - referenceInterest, 6);
    expect(result.newMonths).toBe(55);
  });

  it('shows the right formatted reference values for regression output assertions', () => {
    expect(inr(25792.68045374)).toBe('₹25,793');
    expect(inr(43391.16166828)).toBe('₹43,391');
  });
});

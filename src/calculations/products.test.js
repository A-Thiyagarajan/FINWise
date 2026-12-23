import { describe, expect, it } from 'vitest';
import { bonusEstimate, downPaymentPlan, emergencyFund, freelanceIncome, goalSavings, gratuityEstimate, hourlySalary, inflationProjection, leaveEncashment, overtimePay, ppf, rentVsBuy, rentalYield, recurringDeposit, salaryHike, simpleInterest, stampDutyEstimate, stp, sukanyaSamriddhi } from './products';

describe('dedicated product calculations', () => {
  it('solves a zero-return goal contribution from target and existing savings', () => {
    const result = goalSavings(120000, 0, 0, 1);
    expect(result.monthlyContribution).toBe(10000);
    expect(result.shortfall).toBe(120000);
  });

  it('accounts for existing savings growth before solving the goal contribution', () => {
    const result = goalSavings(120000, 12000, 0, 1);
    expect(result.futureExisting).toBe(12000);
    expect(result.monthlyContribution).toBe(9000);
  });

  it('returns zero contribution when projected existing savings meet the target', () => {
    expect(goalSavings(100000, 120000, 0, 1).monthlyContribution).toBe(0);
  });

  it('models monthly STP transfers from a source corpus', () => {
    const result = stp(12000, 1000, 0, 0, 1);
    expect(result.transferred).toBe(12000);
    expect(result.destinationValue).toBe(12000);
    expect(result.sourceRemaining).toBe(0);
  });

  it('keeps untransferred source corpus and grows destination transfers independently', () => {
    const result = stp(24000, 1000, 0, 12, 1);
    const expectedDestination = Array.from({ length: 12 }, (_, month) => 1000 * 1.01 ** month).reduce((sum, value) => sum + value, 0);
    expect(result.transferred).toBe(12000);
    expect(result.sourceRemaining).toBe(12000);
    expect(result.destinationValue).toBeCloseTo(expectedDestination, 8);
  });

  it('calculates leave encashment from monthly Basic + DA and unused days', () => {
    expect(leaveEncashment(60000, 10).payout).toBe(20000);
  });

  it('calculates overtime using hourly base pay and an overtime multiplier', () => {
    expect(overtimePay(20800, 10, 1.5, 208).payout).toBe(1500);
  });

  it('calculates salary hikes as either percentage or fixed annual amounts', () => {
    expect(salaryHike(1800000, 'percentage', 15).revisedAnnual).toBe(2070000);
    expect(salaryHike(1800000, 'fixed', 125000).revisedMonthly).toBeCloseTo(160416.6666667, 6);
    expect(() => salaryHike(100000, 'percentage', 101)).toThrow();
  });

  it('calculates percentage and fixed gross bonus separately from tax', () => {
    expect(bonusEstimate(1800000, 'percentage', 12.5).grossBonus).toBe(225000);
    expect(bonusEstimate(1800000, 'fixed', 87500).grossBonus).toBe(87500);
    expect(() => bonusEstimate(100000, 'percentage', 100.5)).toThrow();
  });

  it('calculates annual freelance net before tax and can show a loss', () => {
    expect(freelanceIncome(2400000, 600000).monthlyNetBeforeTax).toBe(150000);
    expect(freelanceIncome(100000, 125000).annualNetBeforeTax).toBe(-25000);
    expect(() => freelanceIncome(100000, -1)).toThrow();
  });

  it('converts annual salary using configurable decimal hours and work weeks', () => {
    expect(hourlySalary(1560000, 36, 48).hourly).toBeCloseTo(902.77777778, 6);
    expect(hourlySalary(0, 40, 52).hourly).toBe(0);
    expect(() => hourlySalary(100000, 0, 52)).toThrow();
  });

  it('calculates gratuity eligibility, completed-year formula and cap', () => {
    expect(gratuityEstimate(45000, 4).estimatedAmount).toBe(0);
    expect(gratuityEstimate(45000, 5).estimatedAmount).toBeCloseTo(129807.6923077, 6);
    expect(gratuityEstimate(45000, 1, 'fixed-term').eligible).toBe(true);
    expect(gratuityEstimate(1000000, 10).estimatedAmount).toBe(2000000);
    expect(() => gratuityEstimate(45000, 5.5)).toThrow();
  });

  it('uses the selected overtime multiplier and permits quarter-hour inputs', () => {
    expect(overtimePay(41600, 7.5, 2).payout).toBe(3000);
    expect(overtimePay(41600, 0, 2).payout).toBe(0);
    expect(() => overtimePay(-1, 1, 2)).toThrow();
  });

  it('calculates PPF monthly deposits with the annual contribution cap', () => {
    const zeroRate = ppf(1000, 0, 15);
    expect(zeroRate.totalInvested).toBe(180000);
    expect(zeroRate.maturityValue).toBe(180000);
    expect(ppf(1000, 7.1, 15).maturityValue).toBeCloseTo(315567.94, 2);
    expect(ppf(200000, 0, 15).totalInvested).toBe(2250000);
    expect(() => ppf(1000, 7.1, 14)).toThrow();
  });

  it('stops Sukanya deposits after 15 years and projects to maturity', () => {
    const result = sukanyaSamriddhi(1000, 0, 21);
    expect(result.totalInvested).toBe(180000);
    expect(result.maturityValue).toBe(180000);
    expect(result.yearly[20].invested).toBe(180000);
    expect(sukanyaSamriddhi(1000, 8.2, 21).maturityValue).toBeCloseTo(554611.83, 2);
  });

  it('uses quarterly-compounded annual yield for monthly RD deposits', () => {
    const result = recurringDeposit(1000, 0, 5);
    expect(result.totalInvested).toBe(60000);
    expect(result.maturityValue).toBe(60000);
    expect(result.yearly).toHaveLength(5);
    expect(recurringDeposit(1000, 6.7, 5).maturityValue).toBeCloseTo(71365.83, 2);
  });

  it('calculates emergency coverage, gap and monthly build contributions without return assumptions', () => {
    const result = emergencyFund(45000, 8, 120000, 12);
    expect(result.target).toBe(360000);
    expect(result.gap).toBe(240000);
    expect(result.monthlyContribution).toBe(20000);
    expect(emergencyFund(0, 6, 0, 12).fullyFunded).toBe(true);
    expect(emergencyFund(1000, 6, 9000, 12).monthlyContribution).toBe(0);
    expect(() => emergencyFund(1, 0, 0, 12)).toThrow();
  });

  it('matches independently computed goal savings with monthly annuity-due deposits', () => {
    const result = goalSavings(1000000, 100000, 12, 2);
    expect(result.futureExisting).toBeCloseTo(126973.464853, 6);
    expect(result.shortfall).toBeCloseTo(873026.535147, 6);
    expect(result.monthlyContribution).toBeCloseTo(32045.668318, 6);
    expect(goalSavings(120000, 0, 0, 1).monthlyContribution).toBe(10000);
    expect(() => goalSavings(-1, 0, 0, 1)).toThrow();
  });

  it('calculates simple interest and linear maturity with decimal/zero inputs', () => {
    expect(simpleInterest(100000, 6, 3)).toEqual({ principal: 100000, interest: 18000, maturityValue: 118000 });
    expect(simpleInterest(100000, 0, 3).maturityValue).toBe(100000);
    expect(simpleInterest(0, 6, 3).interest).toBe(0);
    expect(() => simpleInterest(100, -1, 3)).toThrow();
  });

  it('calculates forward inflation and inverse present value', () => {
    expect(inflationProjection(100000, 6, 5).futureCost).toBeCloseTo(133822.55776, 6);
    expect(inflationProjection(200000, 6, 5, 'reverse').presentValue).toBeCloseTo(149451.634573, 6);
    expect(inflationProjection(200000, 0, 5, 'reverse').presentValue).toBe(200000);
    expect(() => inflationProjection(1000, -1, 2)).toThrow();
  });

  it('rejects negative and non-finite inputs', () => {
    expect(() => goalSavings(-1, 0, 0, 1)).toThrow();
    expect(() => stp(10000, 500, 4, 8, 0)).toThrow();
    expect(() => leaveEncashment(50000, Number.NaN)).toThrow();
    expect(() => overtimePay(50000, 3, 1.5, 0)).toThrow();
  });

  it('calculates rental yield from entered occupancy and expenses, with zero and decimal boundaries', () => {
    const result = rentalYield(6000000, 30000, 5000, 90);
    expect(result.annualGrossRent).toBe(360000);
    expect(result.annualCollectedRent).toBe(324000);
    expect(result.annualExpenses).toBe(60000);
    expect(result.annualNetRent).toBe(264000);
    expect(result.grossYield).toBe(6);
    expect(result.netYield).toBeCloseTo(4.4, 12);
    expect(rentalYield(0, 100.5, 0, 0).netYield).toBe(0);
    expect(() => rentalYield(1, 1, 0, 100.01)).toThrow();
    expect(() => rentalYield(1, -1)).toThrow();
  });

  it('estimates stamp and registration charges only from explicitly entered rates', () => {
    expect(stampDutyEstimate(7500000, 6, 1, 30000)).toEqual({ propertyValue: 7500000, dutyPercent: 6, registrationPercent: 1, stampDuty: 450000, registration: 30000, totalCharges: 480000, totalAcquisitionCost: 7980000 });
    expect(stampDutyEstimate(0, 0.5, 1, 100).totalCharges).toBe(0);
    expect(() => stampDutyEstimate(100, 101, 1)).toThrow();
    expect(() => stampDutyEstimate(-1, 6)).toThrow();
  });

  it('plans down payment, estimated acquisition cost and monthly savings independently', () => {
    expect(downPaymentPlan(5000000, 20, 7, 500000, 24)).toEqual({ propertyValue: 5000000, downPayment: 1000000, loanAmount: 4000000, acquisitionCosts: 350000, upfrontCash: 1350000, existingSavings: 500000, savingsGap: 850000, monthlySaving: 850000 / 24, monthsToPurchase: 24 });
    expect(downPaymentPlan(1000000, 100, 0, 1000000, 1).monthlySaving).toBe(0);
    expect(() => downPaymentPlan(1000, 20, 7, 0, 0)).toThrow();
    expect(() => downPaymentPlan(1000, 101, 7, 0, 12)).toThrow();
  });

  it('compares rent and buy scenarios with loan amortization and yearly rows', () => {
    const result = rentVsBuy({ propertyValue: 120000, monthlyRent: 1000, downPercent: 50, mortgageRate: 0, loanYears: 1, holdingYears: 1, appreciationRate: 0, rentEscalationRate: 0, maintenancePercent: 0, transactionCostPercent: 0, investmentReturn: 0 });
    expect(result.loanPrincipal).toBe(60000);
    expect(result.emi).toBe(5000);
    expect(result.remainingLoan).toBe(0);
    expect(result.futurePropertyValue).toBe(120000);
    expect(result.buyerEquity).toBe(120000);
    expect(result.renterPortfolio).toBe(108000);
    expect(result.advantage).toBe(12000);
    expect(result.yearly).toHaveLength(1);
    expect(result.yearly[0].annualRent).toBe(12000);
    const zeroRent = rentVsBuy({ propertyValue: 120000, monthlyRent: 0, downPercent: 0, mortgageRate: 0, loanYears: 1, holdingYears: 1, appreciationRate: 0, rentEscalationRate: 0, maintenancePercent: 0, transactionCostPercent: 0, investmentReturn: 0 });
    expect(zeroRent.buyerEquity).toBe(120000);
    expect(zeroRent.renterPortfolio).toBeCloseTo(120000, 8);
    const largeDecimal = rentalYield(1000000000.5, 12345.67, 456.78, 99.5);
    expect(largeDecimal.grossYield).toBeCloseTo(0.014814804, 8);
    expect(() => rentVsBuy({ propertyValue: 1, monthlyRent: 1, downPercent: 20, mortgageRate: 8, loanYears: 0, holdingYears: 1, appreciationRate: 5, rentEscalationRate: 5, maintenancePercent: 1, transactionCostPercent: 2, investmentReturn: 5 })).toThrow();
    expect(() => rentVsBuy({ propertyValue: 1, monthlyRent: 1, downPercent: 20, mortgageRate: -1, loanYears: 20, holdingYears: 1, appreciationRate: 5, rentEscalationRate: 5, maintenancePercent: 1, transactionCostPercent: 2, investmentReturn: 5 })).toThrow();
  });
});

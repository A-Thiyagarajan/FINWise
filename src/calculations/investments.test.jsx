import { describe, expect, it } from 'vitest';
import { calcEPF, calcLumpsum, calcRetirement, calcSIP, calcSWP, calcXIRR } from '../App';
import { stp, sukanyaSamriddhi } from './products';
import React from 'react';
import { cleanup, fireEvent, render } from '@testing-library/react';
import App from '../App';

const independentXirr = (flows) => {
  const ordered = [...flows].sort((a, b) => new Date(a.date) - new Date(b.date));
  const start = new Date(ordered[0].date).getTime();
  const npv = (rate) => ordered.reduce((sum, flow) => sum + flow.amount / (1 + rate) ** ((new Date(flow.date).getTime() - start) / (365 * 86400000)), 0);
  let low = -0.99;
  let high = 2;
  for (let i = 0; i < 160; i += 1) {
    const mid = (low + high) / 2;
    if (npv(mid) > 0) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
};

describe('investment products against independent reference arithmetic', () => {
  it('calculates a two-year 10% step-up SIP with beginning-of-month deposits', () => {
    let balance = 0;
    let invested = 0;
    let deposit = 1000;
    for (let year = 0; year < 2; year += 1) {
      for (let month = 0; month < 12; month += 1) {
        balance = (balance + deposit) * 1.01;
        invested += deposit;
      }
      deposit *= 1.1;
    }
    const result = calcSIP(1000, 12, 2, 10);
    expect(invested).toBe(25200);
    expect(result.maturityValue).toBeCloseTo(28524.13230606, 8);
    expect(result.maturityValue).toBeCloseTo(balance, 8);
  });

  it('uses quarterly compounding for a 12-year fixed deposit', () => {
    const expected = 500000 * (1 + 0.072 / 4) ** 48;
    expect(calcLumpsum(500000, 7.2, 12, 4).maturityValue).toBeCloseTo(expected, 8);
    expect(expected).toBeCloseTo(1177235.49573177, 8);
  });

  it('projects an SWP with return credited before each monthly withdrawal', () => {
    let balance = 500000;
    let withdrawn = 0;
    let exhaustedMonth = null;
    for (let month = 1; month <= 144; month += 1) {
      balance *= 1.01;
      const payment = Math.min(balance, 35000);
      balance -= payment;
      withdrawn += payment;
      if (balance <= 0.5 && exhaustedMonth === null) exhaustedMonth = month;
    }
    const result = calcSWP(500000, 35000, 12, 12);
    expect(result.withdrawn).toBeCloseTo(542264.06522890, 6);
    expect(result.withdrawn).toBeCloseTo(withdrawn, 8);
    expect(result.remaining).toBe(balance);
    expect(result.exhaustedMonth).toBe(exhaustedMonth);
  });

  it('separates EPS from EPF and reports capped EPS contributions', () => {
    const result = calcEPF(55000, 12, 12, 8, 8.25, 12);
    expect(result.totalInvested).toBeCloseTo(2826048.83130157, 5);
    expect(result.epsContributions).toBeCloseTo(179928, 5);
    expect(result.maturityValue).toBeCloseTo(4358860.40223572, 5);
  });

  it('caps Sukanya monthly contribution and stops new deposits after 15 years', () => {
    const result = sukanyaSamriddhi(15000, 8.2, 21);
    expect(result.totalInvested).toBe(2250000);
    expect(result.maturityValue).toBeCloseTo(6932647.84016257, 4);
    expect(result.yearly[20].invested).toBe(2250000);
  });

  it('models STP source depletion and destination compounding as distinct balances', () => {
    const result = stp(500000, 15000, 4, 12, 12);
    expect(result.transferred).toBeCloseTo(530912.50192836, 5);
    expect(result.sourceRemaining).toBe(0);
    expect(result.destinationValue).toBeCloseTo(1865918.09391142, 5);
    expect(result.totalValue).toBeCloseTo(result.destinationValue, 8);
  });

  it('projects retirement needs using inflation-adjusted 25-year real spending', () => {
    const result = calcRetirement(30, 60, 50000, 6, 12, 7, 500000);
    expect(result.futureMonthlyExp).toBeCloseTo(287174.55864566, 6);
    expect(result.requiredCorpus).toBeCloseTo(76427464.50887771, 5);
    expect(result.fvExisting).toBeCloseTo(14979961.06045558, 5);
    expect(result.requiredSIP).toBeCloseTo(17581.72648248, 6);
  });

  it('checks the application XIRR against an independent 365-day NPV bisection', () => {
    const flows = [{ amount: -200000, date: '2023-01-15' }, { amount: -100000, date: '2024-01-15' }, { amount: 385000, date: '2026-12-15' }];
    const expected = independentXirr(flows);
    const actual = calcXIRR(flows);
    expect(expected * 100).toBeCloseTo(7.1914700625, 8);
    expect(actual.error).toBeNull();
    expect(actual.rate / 100).toBeCloseTo(expected, 8);
  });
});

it('EPF screen separates EPS from the EPF corpus and updates/reset its salary control', () => {
  window.history.replaceState({}, '', '/calculator/epf');
  const view = render(<App />);
  expect(document.body.textContent).toContain('Employer EPS (separate)');
  expect(document.body.textContent).toContain('government EPS contributions');
  const salary = document.querySelector('input[aria-label="Monthly Basic Salary"]');
  expect(salary).toBeTruthy();
  const before = document.body.textContent;
  fireEvent.change(salary, { target: { value: '100000' } });
  expect(document.body.textContent).not.toBe(before);
  fireEvent.click([...document.querySelectorAll('button')].find((button) => button.textContent.includes('Reset')));
  expect(salary.value).toBe('55000');
  expect(document.body.textContent).not.toMatch(/NaN|Infinity|undefined/);
  view.unmount();
  cleanup();
});

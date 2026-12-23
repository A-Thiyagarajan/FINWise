import React from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import App from '../App';

const formatINR = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
const cases = [
  ['emi', 1200000, 10.5, 5, 25792.68045374],
  ['home-loan', 5000000, 8.5, 20, 43391.16166828],
  ['car-loan', 900000, 9.2, 5, 18770.00045930],
  ['bike-loan', 1200000, 10.5, 5, 25792.68045374],
  ['education-loan', 1200000, 10.5, 5, 25792.68045374],
  ['gold-loan', 1200000, 10.5, 5, 25792.68045374],
  ['business-loan', 1200000, 10.5, 5, 25792.68045374],
  ['mortgage', 1200000, 10.5, 5, 25792.68045374],
];

beforeEach(() => { localStorage.clear(); });
afterEach(cleanup);

describe('individual reducing-balance loan UI verification', () => {
  it.each(cases)('%s displays its independent EMI result, updates, and resets', (id, principal, rate, years, expected) => {
    window.history.replaceState({}, '', `/calculator/${id}`);
    render(<App />);
    expect(document.body.textContent).toContain(formatINR(expected));
    const amount = document.querySelector('input[aria-label="Loan Amount"]');
    expect(amount).toBeTruthy();
    expect(Number(amount.min)).toBe(50000);
    expect(Number(amount.max)).toBe(20000000);
    fireEvent.change(amount, { target: { value: '1500000' } });
    const updatedExpected = expected * (1500000 / principal);
    expect(document.body.textContent).toContain(formatINR(updatedExpected));
    fireEvent.click(document.querySelector('button[aria-label="Reset"]') || [...document.querySelectorAll('button')].find((button) => button.textContent.includes('Reset')));
    expect(document.body.textContent).toContain(formatINR(expected));
    expect(Number(amount.value)).toBe(principal);
    expect(rate).toBeGreaterThanOrEqual(0);
    expect(years).toBeGreaterThan(0);
  });

  it('permits zero interest for the UI EMI model without producing NaN or Infinity', () => {
    window.history.replaceState({}, '', '/calculator/emi');
    render(<App />);
    const rate = document.querySelector('input[aria-label="Interest Rate (p.a.)"]');
    fireEvent.change(rate, { target: { value: '0' } });
    expect(document.body.textContent).toContain(formatINR(20000));
    expect(document.body.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });
});
const specialLoanControls = [
  ['loan-eligibility', 'Monthly Net Income', '150000', '120000'],
  ['loan-prepayment', 'Extra Monthly', '9000', '5000'],
  ['balance-transfer', 'New Interest Rate', '0', '8.5'],
  ['refinancing', 'New Loan Tenure', '10', '5'],
  ['part-payment', 'One-Time Part Payment', '200000', '100000'],
  ['reverse-emi', 'Target Monthly EMI', '30000', '25000'],
  ['flat-vs-reducing', 'Interest Rate', '12.5', '10.5'],
];

describe('individual loan-product controls and reset behavior', () => {
  it.each(specialLoanControls)('%s renders its product-specific control and resets it', (id, label, changedValue, defaultValue) => {
    window.history.replaceState({}, '', `/calculator/${id}`);
    render(<App />);
    const control = document.querySelector(`input[aria-label="${label}"]`);
    expect(control).toBeTruthy();
    const before = document.body.textContent;
    fireEvent.change(control, { target: { value: changedValue } });
    expect(control.value).toBe(changedValue);
    expect(document.body.textContent).not.toBe(before);
    fireEvent.click([...document.querySelectorAll('button')].find((button) => button.textContent.includes('Reset')));
    expect(control.value).toBe(defaultValue);
    expect(document.body.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });

  it('shows independent same-term transfer savings after its fee', () => {
    window.history.replaceState({}, '', '/calculator/balance-transfer');
    render(<App />);
    expect(document.body.textContent).toContain('₹65,371');
    expect(document.body.textContent).toContain('Current vs New Interest');
    expect(document.body.textContent).toContain('Transfer Fee');
  });

  it('shows independent refinancing savings and its separate new tenure', () => {
    window.history.replaceState({}, '', '/calculator/refinancing');
    render(<App />);
    expect(document.body.textContent).toContain('₹30,427');
    expect(document.body.textContent).toContain('New Loan Tenure');
    expect(document.body.textContent).toContain('Switching Fee');
  });

  it('exposes all one-time part-payment fields and a non-error result', () => {
    window.history.replaceState({}, '', '/calculator/part-payment');
    render(<App />);
    expect(document.querySelector('input[aria-label="One-Time Part Payment"]')).toBeTruthy();
    expect(document.querySelector('input[aria-label="Payment Month"]')).toBeTruthy();
    expect(document.body.textContent).toContain('One-time payment at month 12');
    expect(document.body.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });
});
it('enforces the displayed loan slider min/max and decimal step at extreme UI values', () => {
  window.history.replaceState({}, '', '/calculator/emi');
  render(<App />);
  const amount = document.querySelector('input[aria-label="Loan Amount"]');
  const rate = document.querySelector('input[aria-label="Interest Rate (p.a.)"]');
  const tenure = document.querySelector('input[aria-label="Tenure"]');
  expect([amount.min, amount.max, rate.min, rate.max, rate.step, tenure.min, tenure.max]).toEqual(['50000', '20000000', '0', '30', '0.1', '1', '35']);
  fireEvent.change(amount, { target: { value: '20000000' } });
  fireEvent.change(rate, { target: { value: '30' } });
  fireEvent.change(tenure, { target: { value: '35' } });
  const reference = 20000000 * (0.30 / 12) / (1 - (1 + 0.30 / 12) ** -(35 * 12));
  expect(document.body.textContent).toContain(formatINR(reference));
  expect(document.body.textContent).not.toMatch(/NaN|Infinity|undefined/);
});

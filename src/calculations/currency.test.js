import { describe, expect, it } from 'vitest';
import { currencyConversion, formatCurrencyAmount } from './currency';

describe('independent currency conversion checks', () => {
  it('converts by multiplying a quoted target-units-per-source-unit rate', () => {
    const forward = currencyConversion(100, 'USD', 'INR', 84.5);
    expect(forward.convertedAmount).toBe(8450);
    expect(forward.rate).toBe(84.5);
    expect(forward.rateSource).toContain('not live');
  });

  it('converts in the reverse direction with the reciprocal quote and rounds only for display', () => {
    const reverse = currencyConversion(8450, 'INR', 'USD', 1 / 84.5);
    expect(reverse.convertedAmount).toBeCloseTo(100, 12);
    expect(currencyConversion(1000, 'INR', 'USD', 1 / 84.5).convertedAmount).toBeCloseTo(11.8343195266272, 12);
    expect(formatCurrencyAmount(reverse.convertedAmount, 'USD')).toContain('100.00');
    expect(formatCurrencyAmount(11.8343195266, 'JPY')).not.toContain('.');
  });

  it('returns the original amount for same-currency conversion without an exchange rate', () => {
    expect(currencyConversion(-12.345, 'EUR', 'EUR', '').convertedAmount).toBe(-12.345);
    expect(currencyConversion(0, 'JPY', 'JPY', null).rate).toBe(1);
  });

  it('handles small, zero and large finite values without NaN or Infinity', () => {
    expect(currencyConversion(0, 'USD', 'INR', 84.5).convertedAmount).toBe(0);
    expect(currencyConversion(0.01, 'USD', 'JPY', 149.125).convertedAmount).toBeCloseTo(1.49125, 12);
    expect(currencyConversion(1e15, 'USD', 'INR', 84.5).convertedAmount).toBe(8.45e16);
  });

  it.each(['', 0, -1, Number.NaN, Number.POSITIVE_INFINITY])('rejects missing or invalid cross-currency rate %s', (rate) => {
    expect(() => currencyConversion(10, 'USD', 'INR', rate)).toThrow(/positive exchange rate/);
  });

  it('rejects non-finite amounts and unsupported currency codes', () => {
    expect(() => currencyConversion('', 'USD', 'INR', 1)).toThrow(/required/);
    expect(() => currencyConversion(Number.NaN, 'USD', 'INR', 1)).toThrow(/finite number/);
    expect(() => currencyConversion(1e308, 'USD', 'INR', 1e308)).toThrow(/numeric range/);
    expect(() => currencyConversion(10, 'CAD', 'INR', 1)).toThrow(/Unsupported currency/);
    expect(() => formatCurrencyAmount(10, 'XYZ')).toThrow(/Unsupported currency/);
  });
});

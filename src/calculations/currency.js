export const CURRENCY_CODES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'JPY'];

export function currencyConversion(amount, sourceCurrency, targetCurrency, targetUnitsPerSourceUnit) {
  if (amount === '' || amount === null || amount === undefined) throw new Error('Amount is required.');
  const value = Number(amount);
  if (!Number.isFinite(value)) throw new Error('Amount must be a finite number.');
  if (!CURRENCY_CODES.includes(sourceCurrency) || !CURRENCY_CODES.includes(targetCurrency)) throw new Error('Unsupported currency code.');
  if (sourceCurrency === targetCurrency) {
    return { amount: value, sourceCurrency, targetCurrency, rate: 1, convertedAmount: value, rateSource: 'Same currency; no exchange rate used' };
  }
  const rate = Number(targetUnitsPerSourceUnit);
  if (!Number.isFinite(rate) || rate <= 0) throw new Error('Enter a positive exchange rate in target units per one source unit.');
  const convertedAmount = value * rate;
  if (!Number.isFinite(convertedAmount)) throw new Error('Converted amount is outside the supported numeric range.');
  return { amount: value, sourceCurrency, targetCurrency, rate, convertedAmount, rateSource: 'Manually entered illustrative rate; not live or independently verified' };
}

export function formatCurrencyAmount(amount, currency) {
  if (!CURRENCY_CODES.includes(currency)) throw new Error('Unsupported currency code.');
  const value = Number(amount);
  if (!Number.isFinite(value)) throw new Error('Amount must be a finite number.');
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(value);
}

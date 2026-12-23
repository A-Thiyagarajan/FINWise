const finiteNonNegative = (value, label) => {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) throw new Error(`${label} must be a finite non-negative number.`);
  return amount;
};

export function profitAndLoss(revenue, costOfGoodsSold, operatingExpenses) {
  const sales = finiteNonNegative(revenue, 'Revenue');
  const cogs = finiteNonNegative(costOfGoodsSold, 'Cost of goods sold');
  const expenses = finiteNonNegative(operatingExpenses, 'Operating expenses');
  const grossProfit = sales - cogs;
  const operatingProfit = grossProfit - expenses;
  return {
    revenue: sales,
    costOfGoodsSold: cogs,
    operatingExpenses: expenses,
    grossProfit,
    operatingProfit,
    grossMarginPercent: sales > 0 ? grossProfit / sales * 100 : 0,
    operatingMarginPercent: sales > 0 ? operatingProfit / sales * 100 : 0,
  };
}

export function breakEven(fixedCosts, sellingPricePerUnit, variableCostPerUnit) {
  const fixed = finiteNonNegative(fixedCosts, 'Fixed costs');
  const price = finiteNonNegative(sellingPricePerUnit, 'Selling price per unit');
  const variable = finiteNonNegative(variableCostPerUnit, 'Variable cost per unit');
  const contribution = price - variable;
  const units = contribution > 0 ? Math.ceil(fixed / contribution) : null;
  return { fixedCosts: fixed, sellingPricePerUnit: price, variableCostPerUnit: variable, contributionPerUnit: contribution, breakEvenUnits: units, breakEvenRevenue: units === null ? null : units * price };
}

export function workingCapital(currentAssets, currentLiabilities) {
  const assets = finiteNonNegative(currentAssets, 'Current assets');
  const liabilities = finiteNonNegative(currentLiabilities, 'Current liabilities');
  return { currentAssets: assets, currentLiabilities: liabilities, netWorkingCapital: assets - liabilities, currentRatio: liabilities > 0 ? assets / liabilities : null };
}

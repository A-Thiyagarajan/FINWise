const requiredFinite = (value, label) => {
  if (value === '' || value === null || value === undefined) throw new Error(`${label} is required.`);
  const number = Number(value);
  if (!Number.isFinite(number)) throw new Error(`${label} must be finite.`);
  return number;
};

const nonNegative = (value, label) => {
  const number = requiredFinite(value, label);
  if (number < 0) throw new Error(`${label} must be non-negative.`);
  return number;
};

export function returnMetrics(initialValue, finalValue, years) {
  const initial = nonNegative(initialValue, 'Initial value');
  const final = nonNegative(finalValue, 'Final value');
  const duration = nonNegative(years, 'Duration');
  if (initial === 0) throw new Error('Initial value must be greater than zero.');
  if (duration === 0 || duration > 100) throw new Error('Duration must be greater than zero and at most 100 years.');
  const gain = final - initial;
  const totalROIPercent = gain / initial * 100;
  const annualizedROIPercent = final === 0 ? -100 : Math.expm1((Math.log(final) - Math.log(initial)) / duration) * 100;
  if (![gain, totalROIPercent, annualizedROIPercent].every(Number.isFinite)) throw new Error('Return is outside the supported numeric range.');
  return { initialValue: initial, finalValue: final, years: duration, gain, totalROIPercent, annualizedROIPercent };
}

export function weightedAverageCost(orders) {
  if (!Array.isArray(orders)) throw new Error('Orders must be a list.');
  let totalQuantity = 0;
  let totalCost = 0;
  const normalizedOrders = orders.map((order, index) => {
    const quantity = nonNegative(order?.q, `Order ${index + 1} quantity`);
    const price = nonNegative(order?.p, `Order ${index + 1} price`);
    totalQuantity += quantity;
    totalCost += quantity * price;
    return { quantity, price, cost: quantity * price };
  });
  if (!Number.isFinite(totalQuantity) || !Number.isFinite(totalCost)) throw new Error('Order totals are outside the supported numeric range.');
  return { orders: normalizedOrders, totalQuantity, totalCost, averagePrice: totalQuantity > 0 ? totalCost / totalQuantity : null };
}

export function brokerageEstimate(buyPrice, sellPrice, quantity, brokeragePercentPerSide = 0, additionalCostPercent = 0) {
  const buy = nonNegative(buyPrice, 'Buy price');
  const sell = nonNegative(sellPrice, 'Sell price');
  const units = nonNegative(quantity, 'Quantity');
  const brokerageRate = nonNegative(brokeragePercentPerSide, 'Brokerage percentage');
  const additionalRate = nonNegative(additionalCostPercent, 'Additional cost percentage');
  if (brokerageRate > 100 || additionalRate > 100) throw new Error('Entered cost percentages must not exceed 100%.');
  const buyTurnover = buy * units;
  const sellTurnover = sell * units;
  const turnover = buyTurnover + sellTurnover;
  const grossProfitLoss = (sell - buy) * units;
  const brokerage = (buyTurnover + sellTurnover) * brokerageRate / 100;
  const additionalCosts = turnover * additionalRate / 100;
  const netProfitLoss = grossProfitLoss - brokerage - additionalCosts;
  if (![turnover, grossProfitLoss, brokerage, additionalCosts, netProfitLoss].every(Number.isFinite)) throw new Error('Estimated result is outside the supported numeric range.');
  return { buyPrice: buy, sellPrice: sell, quantity: units, buyTurnover, sellTurnover, turnover, grossProfitLoss, brokeragePercentPerSide: brokerageRate, additionalCostPercent: additionalRate, brokerage, additionalCosts, netProfitLoss };
}

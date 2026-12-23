const finiteNonNegative = (value, label) => {
  const result = Number(value);
  if (!Number.isFinite(result) || result < 0) throw new Error(`${label} must be a finite non-negative number.`);
  return result;
};

const wholeMonths = (years) => {
  const duration = Number(years);
  if (!Number.isFinite(duration) || duration <= 0 || duration > 100) throw new Error('Duration must be greater than 0 and no more than 100 years.');
  return Math.round(duration * 12);
};

export function goalSavings(target, existing, annualReturn, years) {
  const goal = finiteNonNegative(target, 'Target');
  const current = finiteNonNegative(existing, 'Existing savings');
  const annual = finiteNonNegative(annualReturn, 'Annual return');
  const months = wholeMonths(years);
  const monthlyRate = annual / 1200;
  const futureExisting = current * Math.pow(1 + monthlyRate, months);
  const shortfall = Math.max(0, goal - futureExisting);
  const growthFactor = Math.pow(1 + monthlyRate, months);
  const monthlyContribution = shortfall === 0 ? 0 : monthlyRate === 0
    ? shortfall / months
    : shortfall * monthlyRate / ((growthFactor - 1) * (1 + monthlyRate));
  return { target: goal, futureExisting, shortfall, monthlyContribution, months };
}

export function stp(sourceCorpus, monthlyTransfer, sourceAnnualReturn, destinationAnnualReturn, years) {
  let source = finiteNonNegative(sourceCorpus, 'Source corpus');
  const transfer = finiteNonNegative(monthlyTransfer, 'Monthly transfer');
  const sourceRate = finiteNonNegative(sourceAnnualReturn, 'Source return') / 1200;
  const destinationRate = finiteNonNegative(destinationAnnualReturn, 'Destination return') / 1200;
  const months = wholeMonths(years);
  let destination = 0;
  let transferred = 0;
  const yearly = [];
  for (let month = 1; month <= months; month += 1) {
    source *= 1 + sourceRate;
    destination *= 1 + destinationRate;
    const amount = Math.min(source, transfer);
    source -= amount;
    destination += amount;
    transferred += amount;
    if (month % 12 === 0) yearly.push({ year: month / 12, transferred, source, destination, total: source + destination });
  }
  return { sourceRemaining: source, destinationValue: destination, totalValue: source + destination, transferred, exhausted: source < 1e-8, yearly };
}

export function leaveEncashment(monthlyBasicAndDA, unusedDays, divisor = 30) {
  const monthly = finiteNonNegative(monthlyBasicAndDA, 'Monthly Basic + DA');
  const days = finiteNonNegative(unusedDays, 'Unused leave days');
  const monthDays = finiteNonNegative(divisor, 'Monthly day divisor');
  if (!monthDays) throw new Error('Monthly day divisor must be greater than zero.');
  return { dailyRate: monthly / monthDays, unusedDays: days, payout: (monthly / monthDays) * days };
}

export function overtimePay(monthlyBasicAndDA, overtimeHours, multiplier = 1.5, monthlyWorkHours = 208) {
  const monthly = finiteNonNegative(monthlyBasicAndDA, 'Monthly Basic + DA');
  const hours = finiteNonNegative(overtimeHours, 'Overtime hours');
  const factor = finiteNonNegative(multiplier, 'Overtime multiplier');
  const workHours = finiteNonNegative(monthlyWorkHours, 'Monthly work hours');
  if (!workHours) throw new Error('Monthly work hours must be greater than zero.');
  const hourlyRate = monthly / workHours;
  return { hourlyRate, overtimeHours: hours, multiplier: factor, payout: hourlyRate * hours * factor };
}

export function gratuityEstimate(monthlyWages, completedYears, employmentType = 'regular', cap = 2000000) {
  const monthly = finiteNonNegative(monthlyWages, 'Monthly wages');
  const years = finiteNonNegative(completedYears, 'Completed service years');
  const limit = finiteNonNegative(cap, 'Gratuity cap');
  if (!Number.isInteger(years)) throw new Error('Completed service years must be a whole number.');
  const eligibleYears = employmentType === 'fixed-term' ? years >= 1 : years >= 5;
  const gross = eligibleYears ? monthly * 15 / 26 * years : 0;
  return { eligible: eligibleYears, completedYears: years, gross, estimatedAmount: Math.min(limit, gross), cap: limit, employmentType };
}

export function salaryHike(currentAnnual, mode, value) {
  const current = finiteNonNegative(currentAnnual, 'Current annual salary');
  const input = finiteNonNegative(value, 'Hike value');
  if (mode === 'percentage' && input > 100) throw new Error('Hike percentage must not exceed 100%.');
  const increase = mode === 'percentage' ? current * input / 100 : input;
  return { currentAnnual: current, increase, revisedAnnual: current + increase, currentMonthly: current / 12, increaseMonthly: increase / 12, revisedMonthly: (current + increase) / 12 };
}

export function bonusEstimate(baseAnnual, mode, value) {
  const base = finiteNonNegative(baseAnnual, 'Bonus base salary');
  const input = finiteNonNegative(value, 'Bonus value');
  if (mode === 'percentage' && input > 100) throw new Error('Bonus percentage must not exceed 100%.');
  return { baseAnnual: base, grossBonus: mode === 'percentage' ? base * input / 100 : input, mode };
}

export function freelanceIncome(annualBillings, annualExpenses) {
  const billings = finiteNonNegative(annualBillings, 'Annual billings');
  const expenses = finiteNonNegative(annualExpenses, 'Annual business expenses');
  return { annualBillings: billings, annualExpenses: expenses, annualNetBeforeTax: billings - expenses, monthlyNetBeforeTax: (billings - expenses) / 12 };
}

export function hourlySalary(annualSalary, hoursPerWeek = 40, workWeeksPerYear = 52) {
  const annual = finiteNonNegative(annualSalary, 'Annual salary');
  const hours = finiteNonNegative(hoursPerWeek, 'Hours per week');
  const weeks = finiteNonNegative(workWeeksPerYear, 'Work weeks per year');
  if (!hours || !weeks) throw new Error('Hours per week and work weeks must be greater than zero.');
  const annualHours = hours * weeks;
  return { annualSalary: annual, hoursPerWeek: hours, workWeeksPerYear: weeks, annualHours, hourly: annual / annualHours, dailyAtEightHours: annual / annualHours * 8, monthly: annual / 12 };
}

export function emergencyFund(monthlyEssentialExpenses, coverageMonths, existingSavings, buildMonths) {
  const expense = finiteNonNegative(monthlyEssentialExpenses, 'Monthly essential expenses');
  const coverage = finiteNonNegative(coverageMonths, 'Coverage months');
  const existing = finiteNonNegative(existingSavings, 'Existing emergency savings');
  const duration = finiteNonNegative(buildMonths, 'Savings build months');
  if (!Number.isInteger(coverage) || coverage < 1 || !Number.isInteger(duration) || duration < 1) throw new Error('Coverage and build duration must be positive whole months.');
  const target = expense * coverage;
  const gap = Math.max(0, target - existing);
  return { target, gap, existing, coverageMonths: coverage, buildMonths: duration, monthlyContribution: gap / duration, fullyFunded: gap === 0 };
}

export function simpleInterest(principal, annualRate, years) {
  const p = finiteNonNegative(principal, 'Principal');
  const rate = finiteNonNegative(annualRate, 'Annual rate');
  const duration = finiteNonNegative(years, 'Duration');
  const interest = p * rate * duration / 100;
  return { principal: p, interest, maturityValue: p + interest };
}

export function inflationProjection(amount, annualInflation, years, mode = 'forward') {
  const value = finiteNonNegative(amount, 'Amount');
  const rate = finiteNonNegative(annualInflation, 'Inflation rate');
  const duration = finiteNonNegative(years, 'Duration');
  const factor = Math.pow(1 + rate / 100, duration);
  return mode === 'reverse'
    ? { input: value, presentValue: value / factor, futureCost: value, factor }
    : { input: value, presentValue: value, futureCost: value * factor, factor };
}

export function rentalYield(propertyValue, monthlyRent, monthlyExpenses = 0, occupancyPercent = 100) {
  const value = finiteNonNegative(propertyValue, 'Property value');
  const rent = finiteNonNegative(monthlyRent, 'Monthly rent');
  const expenses = finiteNonNegative(monthlyExpenses, 'Monthly expenses');
  const occupancy = finiteNonNegative(occupancyPercent, 'Occupancy percentage');
  if (occupancy > 100) throw new Error('Occupancy percentage must not exceed 100%.');
  const annualGrossRent = rent * 12;
  const annualCollectedRent = annualGrossRent * occupancy / 100;
  const annualExpenses = expenses * 12;
  const annualNetRent = annualCollectedRent - annualExpenses;
  return { annualGrossRent, annualCollectedRent, annualExpenses, annualNetRent, grossYield: value > 0 ? annualGrossRent / value * 100 : 0, netYield: value > 0 ? annualNetRent / value * 100 : 0 };
}

export function stampDutyEstimate(propertyValue, dutyPercent, registrationPercent = 0, registrationCap = Infinity) {
  const value = finiteNonNegative(propertyValue, 'Property value');
  const dutyRate = finiteNonNegative(dutyPercent, 'Illustrative stamp duty rate');
  const regRate = finiteNonNegative(registrationPercent, 'Illustrative registration rate');
  if (dutyRate > 100 || regRate > 100) throw new Error('Entered charge percentages must not exceed 100%.');
  const cap = registrationCap === Infinity ? Infinity : finiteNonNegative(registrationCap, 'Registration cap');
  const stampDuty = value * dutyRate / 100;
  const registration = Math.min(value * regRate / 100, cap);
  return { propertyValue: value, dutyPercent: dutyRate, registrationPercent: regRate, stampDuty, registration, totalCharges: stampDuty + registration, totalAcquisitionCost: value + stampDuty + registration };
}

export function downPaymentPlan(propertyValue, downPercent, acquisitionCostPercent, existingSavings, monthsToPurchase) {
  const value = finiteNonNegative(propertyValue, 'Property value');
  const downRate = finiteNonNegative(downPercent, 'Down payment percentage');
  const costsRate = finiteNonNegative(acquisitionCostPercent, 'Acquisition cost percentage');
  const saved = finiteNonNegative(existingSavings, 'Existing savings');
  const months = finiteNonNegative(monthsToPurchase, 'Months to purchase');
  if (downRate > 100 || costsRate > 100 || !Number.isInteger(months) || months < 1) throw new Error('Percentages must be at most 100 and purchase horizon must be a positive whole month count.');
  const downPayment = value * downRate / 100;
  const acquisitionCosts = value * costsRate / 100;
  const upfrontCash = downPayment + acquisitionCosts;
  const savingsGap = Math.max(0, upfrontCash - saved);
  return { propertyValue: value, downPayment, loanAmount: value - downPayment, acquisitionCosts, upfrontCash, existingSavings: saved, savingsGap, monthlySaving: savingsGap / months, monthsToPurchase: months };
}

export function rentVsBuy({ propertyValue, monthlyRent, downPercent, mortgageRate, loanYears, holdingYears, appreciationRate, rentEscalationRate, maintenancePercent, transactionCostPercent, investmentReturn }) {
  const value = finiteNonNegative(propertyValue, 'Property value');
  const rent = finiteNonNegative(monthlyRent, 'Monthly rent');
  const downRate = finiteNonNegative(downPercent, 'Down payment percentage');
  const mortgageAnnual = finiteNonNegative(mortgageRate, 'Mortgage rate');
  const loanDuration = finiteNonNegative(loanYears, 'Loan tenure');
  const holdingDuration = finiteNonNegative(holdingYears, 'Holding period');
  const rentRate = Number(appreciationRate);
  const escalation = Number(rentEscalationRate);
  const maintenanceRate = finiteNonNegative(maintenancePercent, 'Maintenance percentage');
  const transactionRate = finiteNonNegative(transactionCostPercent, 'Transaction cost percentage');
  const returnRate = Number(investmentReturn);
  if (![rentRate, escalation, returnRate].every(Number.isFinite) || rentRate <= -100 || escalation <= -100 || returnRate <= -100) throw new Error('Appreciation, rent escalation and investment return must be finite and greater than -100%.');
  if (downRate > 100 || maintenanceRate > 100 || transactionRate > 100 || mortgageAnnual > 100 || !Number.isInteger(loanDuration) || loanDuration < 1 || !Number.isInteger(holdingDuration) || holdingDuration < 1 || loanDuration > 50 || holdingDuration > 50) throw new Error('Rates and costs must be at most 100%; tenures must be whole years from 1 to 50.');
  const downPayment = value * downRate / 100;
  const transactionCosts = value * transactionRate / 100;
  const loanPrincipal = value - downPayment;
  const monthlyMortgageRate = mortgageAnnual / 1200;
  const loanMonths = loanDuration * 12;
  const holdingMonths = holdingDuration * 12;
  const emi = loanPrincipal === 0 ? 0 : monthlyMortgageRate === 0 ? loanPrincipal / loanMonths : loanPrincipal * monthlyMortgageRate / (1 - Math.pow(1 + monthlyMortgageRate, -loanMonths));
  let balance = loanPrincipal;
  let renterPortfolio = downPayment + transactionCosts;
  let totalRent = 0;
  let totalOwnerPayments = 0;
  const monthlyInvestmentRate = returnRate / 1200;
  const yearly = [];
  let previousYearRent = 0;
  for (let month = 1; month <= holdingMonths; month += 1) {
    const rentThisMonth = rent * Math.pow(1 + escalation / 100, Math.floor((month - 1) / 12));
    const homeValueThisMonth = value * Math.pow(1 + rentRate / 100, (month - 1) / 12);
    const maintenance = homeValueThisMonth * maintenanceRate / 1200;
    let mortgagePayment = 0;
    if (month <= loanMonths && balance > 0) {
      const interest = balance * monthlyMortgageRate;
      mortgagePayment = Math.min(emi, balance + interest);
      balance = Math.max(0, balance + interest - mortgagePayment);
    }
    const ownerHousingCost = mortgagePayment + maintenance;
    renterPortfolio = renterPortfolio * (1 + monthlyInvestmentRate) + ownerHousingCost - rentThisMonth;
    totalRent += rentThisMonth;
    totalOwnerPayments += ownerHousingCost;
    if (month % 12 === 0) {
      yearly.push({ year: month / 12, propertyValue: value * Math.pow(1 + rentRate / 100, month / 12), loanBalance: balance, renterPortfolio, annualRent: totalRent - previousYearRent, totalRent, totalOwnerPayments });
      previousYearRent = totalRent;
    }
  }
  const futurePropertyValue = value * Math.pow(1 + rentRate / 100, holdingDuration);
  const buyerEquity = futurePropertyValue - balance;
  return { downPayment, transactionCosts, loanPrincipal, emi, loanMonths, holdingMonths, remainingLoan: balance, futurePropertyValue, buyerEquity, renterPortfolio, advantage: buyerEquity - renterPortfolio, totalRent, totalOwnerPayments, yearly };
}

export function recurringDeposit(monthlyDeposit, annualRate, years, compoundingPerYear = 4) {
  const deposit = finiteNonNegative(monthlyDeposit, 'Monthly deposit');
  const annual = finiteNonNegative(annualRate, 'Annual rate');
  const frequency = finiteNonNegative(compoundingPerYear, 'Compounding frequency');
  if (!frequency) throw new Error('Compounding frequency must be greater than zero.');
  const months = wholeMonths(years);
  const monthlyRate = Math.pow(1 + annual / (100 * frequency), frequency / 12) - 1;
  let balance = 0;
  let invested = 0;
  const yearly = [];
  for (let month = 1; month <= months; month += 1) {
    balance = (balance + deposit) * (1 + monthlyRate);
    invested += deposit;
    if (month % 12 === 0) yearly.push({ year: month / 12, invested, value: balance, returns: balance - invested });
  }
  return { totalInvested: invested, maturityValue: balance, estimatedReturns: balance - invested, yearly };
}

export function ppf(monthlyDeposit, annualRate = 7.1, years = 15) {
  const monthly = finiteNonNegative(monthlyDeposit, 'Monthly deposit');
  const annual = Math.min(150000, monthly * 12);
  const depositPerMonth = annual / 12;
  const rate = finiteNonNegative(annualRate, 'Annual rate') / 100;
  const duration = Number(years);
  if (!Number.isInteger(duration) || duration < 15 || duration > 50) throw new Error('PPF duration must be a whole number from 15 to 50 years.');
  let balance = 0;
  let invested = 0;
  let accruedInterest = 0;
  const yearly = [];
  for (let month = 1; month <= duration * 12; month += 1) {
    if (month <= duration * 12) {
      balance += depositPerMonth;
      invested += depositPerMonth;
    }
    accruedInterest += balance * rate / 12;
    if (month % 12 === 0) {
      balance += accruedInterest;
      accruedInterest = 0;
      yearly.push({ year: month / 12, invested, value: balance, returns: balance - invested });
    }
  }
  return { totalInvested: invested, maturityValue: balance, estimatedReturns: balance - invested, yearly };
}

export function sukanyaSamriddhi(monthlyDeposit, annualRate = 8.2, maturityYears = 21, contributionYears = 15) {
  const monthly = finiteNonNegative(monthlyDeposit, 'Monthly deposit');
  const annual = Math.min(150000, monthly * 12);
  const depositPerMonth = annual / 12;
  const rate = finiteNonNegative(annualRate, 'Annual rate') / 100;
  const totalYears = Number(maturityYears);
  const payYears = Number(contributionYears);
  if (!Number.isInteger(totalYears) || !Number.isInteger(payYears) || payYears < 1 || totalYears < payYears || totalYears > 50) throw new Error('Maturity duration must be a whole number at least as long as the contribution period.');
  let balance = 0;
  let invested = 0;
  let accruedInterest = 0;
  const yearly = [];
  for (let month = 1; month <= totalYears * 12; month += 1) {
    if (month <= payYears * 12) {
      balance += depositPerMonth;
      invested += depositPerMonth;
    }
    accruedInterest += balance * rate / 12;
    if (month % 12 === 0) {
      balance += accruedInterest;
      accruedInterest = 0;
      yearly.push({ year: month / 12, invested, value: balance, returns: balance - invested });
    }
  }
  return { totalInvested: invested, maturityValue: balance, estimatedReturns: balance - invested, yearly };
}

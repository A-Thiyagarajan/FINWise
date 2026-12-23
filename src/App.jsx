import React, { lazy, Suspense, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Calculator,
  TrendingUp,
  Landmark,
  ShieldCheck,
  Wallet,
  PiggyBank,
  Home as HomeIcon,
  Briefcase,
  Globe,
  BarChart3,
  Scale,
  BookOpen,
  History as HistoryIcon,
  Star,
  Search,
  Sun,
  Moon,
  LayoutDashboard,
  ChevronRight,
  ChevronDown,
  Download,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  Check,
  X,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Menu,
  Edit3,
  FileText,
  AlertTriangle,
  RefreshCw,
  Compass,
  Layers,
  Shield,
} from 'lucide-react';
const FinancialChart = lazy(() => import('./FinancialChart'));
const GuideHub = lazy(() => import('./GuideHub').then((module) => ({ default: module.GuideHub })));
const GuideArticle = lazy(() => import('./GuideHub').then((module) => ({ default: module.GuideArticle })));
const AboutPage = lazy(() => import('./LegalPages').then((module) => ({ default: module.AboutPage })));
const ContactPage = lazy(() => import('./LegalPages').then((module) => ({ default: module.ContactPage })));
const PrivacyPage = lazy(() => import('./LegalPages').then((module) => ({ default: module.PrivacyPage })));
const TermsPage = lazy(() => import('./LegalPages').then((module) => ({ default: module.TermsPage })));
import { bonusEstimate, downPaymentPlan, emergencyFund, freelanceIncome, goalSavings, gratuityEstimate, hourlySalary, inflationProjection, leaveEncashment, overtimePay, ppf, recurringDeposit, rentVsBuy, rentalYield, salaryHike, simpleInterest, stampDutyEstimate, stp, sukanyaSamriddhi } from './calculations/products';
import { breakEven, profitAndLoss, workingCapital } from './calculations/business';
import { CURRENCY_CODES, currencyConversion, formatCurrencyAmount } from './calculations/currency';
import { brokerageEstimate, returnMetrics, weightedAverageCost } from './calculations/advanced';
import { createCSVBlob, createExcelBuffer, createPdfBlob, triggerDownload } from './financialExports';

/* ============================================================================
 * 1. SHARED UTILITIES, VALIDATION & CSV EXPORT
 * ============================================================================ */

const safeNum = (val, fallback = 0) => {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
};

const APP_BASE_PATH = import.meta.env.PROD ? import.meta.env.BASE_URL.replace(/\/$/, '') : '';
const getAppPath = () => {
  const path = window.location.pathname;
  if (APP_BASE_PATH && path === APP_BASE_PATH) return '/';
  if (APP_BASE_PATH && path.startsWith(`${APP_BASE_PATH}/`)) return path.slice(APP_BASE_PATH.length);
  return path;
};
const withAppBase = (path) => `${APP_BASE_PATH}${path}`;

const loadStoredJSON = (key, legacyKey, fallback) => {
  try {
    let stored = localStorage.getItem(key);
    if (stored === null && legacyKey) {
      stored = localStorage.getItem(legacyKey);
      if (stored !== null) {
        localStorage.setItem(key, stored);
        localStorage.removeItem(legacyKey);
      }
    }
    return stored === null ? fallback : (JSON.parse(stored) ?? fallback);
  } catch {
    return fallback;
  }
};

const clamp = (val, min, max) => Math.min(Math.max(safeNum(val, min), min), max);

const formatINR = (amount, decimals = 0) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safeNum(amount, 0));

const formatCompactINR = (amount) => {
  const num = safeNum(amount, 0);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
  if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
  if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)} K`;
  return `${sign}₹${abs.toFixed(0)}`;
};

const formatNumberIN = (num, decimals = 0) =>
  new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safeNum(num, 0));

const formatPercent = (val, decimals = 2) => `${safeNum(val, 0).toFixed(decimals)}%`;

const loanNumber = (value, label, { min = 0, integer = false } = {}) => {
  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) throw new RangeError(`${label} is required.`);
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || (integer && !Number.isInteger(number))) throw new RangeError(`${label} must be a finite ${integer ? 'whole' : ''} number at least ${min}.`);
  return number;
};

const downloadCSV = (filename, headers, rows, title, summary, inputs) => {
  triggerDownload(createCSVBlob({ title, summary, inputs, headers, rows }), filename);
};

/* ============================================================================
 * 2. PURE JAVASCRIPT FINANCIAL CALCULATION ENGINE
 * ============================================================================ */

export const calcEMI = (principal, annualRate, tenureMonths, processingFee = 0) => {
  const P = loanNumber(principal, 'Principal');
  const rAnn = loanNumber(annualRate, 'Annual interest rate');
  const n = loanNumber(tenureMonths, 'Tenure in months', { min: 1, integer: true });
  const fee = loanNumber(processingFee, 'Processing fee');
  if (P === 0) {
    return { emi: 0, totalPrincipal: 0, totalInterest: 0, totalPayment: 0, fees: fee, totalCost: fee, principalPct: 0, interestPct: 0 };
  }
  const emi = rAnn === 0 ? P / n : (() => {
    const r = rAnn / 12 / 100;
    return (P * r) / (1 - Math.pow(1 + r, -n));
  })();
  const totalPayment = emi * n;
  const totalInterest = Math.max(0, totalPayment - P);
  return {
    emi,
    totalPrincipal: P,
    totalInterest,
    totalPayment,
    fees: fee,
    totalCost: totalPayment + fee,
    principalPct: totalPayment > 0 ? (P / totalPayment) * 100 : 0,
    interestPct: totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0,
  };
};

export const calcAmortization = (principal, annualRate, tenureMonths) => {
  const P = loanNumber(principal, 'Principal');
  const rAnn = loanNumber(annualRate, 'Annual interest rate');
  const n = loanNumber(tenureMonths, 'Tenure in months', { min: 1, integer: true });
  const { emi } = calcEMI(P, rAnn, n);
  const r = rAnn / 12 / 100;
  let balance = P;
  const monthly = [];
  const yearlyMap = {};
  for (let m = 1; m <= n; m++) {
    const interest = r === 0 ? 0 : balance * r;
    let principalPaid = emi - interest;
    if (m === n || principalPaid > balance) principalPaid = balance;
    balance = Math.max(0, balance - principalPaid);
    const payment = principalPaid + interest;
    monthly.push({ month: m, year: Math.ceil(m / 12), emi: payment, principal: principalPaid, interest, closingBalance: balance });
    const yr = Math.ceil(m / 12);
    if (!yearlyMap[yr]) yearlyMap[yr] = { year: yr, principal: 0, interest: 0, payment: 0, closingBalance: balance };
    yearlyMap[yr].principal += principalPaid;
    yearlyMap[yr].interest += interest;
    yearlyMap[yr].payment += payment;
    yearlyMap[yr].closingBalance = balance;
  }
  return { monthly, yearly: Object.values(yearlyMap) };
};

export const calcPrepayment = (principal, annualRate, tenureMonths, extraMonthly = 0, annualLumpSum = 0, chargePct = 0) => {
  const P = loanNumber(principal, 'Principal');
  const rAnn = loanNumber(annualRate, 'Annual interest rate');
  const n = loanNumber(tenureMonths, 'Tenure in months', { min: 1, integer: true });
  loanNumber(extraMonthly, 'Extra monthly payment');
  loanNumber(annualLumpSum, 'Annual lump sum');
  loanNumber(chargePct, 'Prepayment charge');
  const base = calcEMI(P, rAnn, n);
  const r = rAnn / 12 / 100;
  let balance = P;
  let newInterest = 0;
  let totalPrepaid = 0;
  let newMonths = 0;
  for (let m = 1; m <= n && balance > 0.5; m++) {
    const interest = r === 0 ? 0 : balance * r;
    const extra = Math.max(0, safeNum(extraMonthly)) + (m % 12 === 0 ? Math.max(0, safeNum(annualLumpSum)) : 0);
    let totalPay = base.emi + extra;
    let pPaid = totalPay - interest;
    if (pPaid >= balance) {
      pPaid = balance;
      totalPay = pPaid + interest;
    }
    totalPrepaid += Math.max(0, pPaid - Math.max(0, base.emi - interest));
    balance = Math.max(0, balance - pPaid);
    newInterest += interest;
    newMonths = m;
  }
  const penalty = totalPrepaid * (Math.max(0, safeNum(chargePct)) / 100);
  const rawSaved = Math.max(0, base.totalInterest - newInterest);
  return {
    baseEMI: base.emi,
    baseInterest: base.totalInterest,
    baseMonths: n,
    newInterest,
    newMonths,
    monthsSaved: Math.max(0, n - newMonths),
    penalty,
    netInterestSaved: Math.max(0, rawSaved - penalty),
  };
};

export const calcFlatVsReducing = (principal, flatRate, tenureMonths) => {
  const P = loanNumber(principal, 'Principal');
  const rFlat = loanNumber(flatRate, 'Flat interest rate');
  const n = loanNumber(tenureMonths, 'Tenure in months', { min: 1, integer: true });
  const flatInterest = P * (rFlat / 100) * (n / 12);
  const flatEMI = (P + flatInterest) / n;
  let lo = 0;
  let hi = Math.max(100, rFlat * 3.5);
  let eff = rFlat;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (calcEMI(P, mid, n).emi < flatEMI) lo = mid;
    else hi = mid;
    eff = mid;
  }
  const red = calcEMI(P, rFlat, n);
  return {
    flatEMI,
    flatInterest,
    effectiveReducingRate: eff,
    reducingEMI: red.emi,
    reducingInterest: red.totalInterest,
    diff: Math.max(0, flatInterest - red.totalInterest),
  };
};

export const calcLoanEligibility = (monthlyIncome, existingEMI, rate, years, fioRatio = 0.5) => {
  const net = loanNumber(monthlyIncome, 'Monthly income');
  const existing = loanNumber(existingEMI, 'Existing EMI');
  const annualRate = loanNumber(rate, 'Annual interest rate');
  const durationYears = loanNumber(years, 'Tenure in years', { min: 1 });
  const maxEMI = Math.max(0, net * clamp(fioRatio, 0.2, 0.8) - existing);
  const n = Math.max(1, Math.round(durationYears * 12));
  const r = annualRate / 12 / 100;
  const eligiblePrincipal = r === 0 ? maxEMI * n : maxEMI * ((Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n)));
  return { maxEMI, eligiblePrincipal };
};

export const calcReverseEMI = (targetEMI, annualRate, tenureMonths) => {
  const payment = loanNumber(targetEMI, 'Target EMI');
  const months = loanNumber(tenureMonths, 'Tenure in months', { min: 1, integer: true });
  const monthlyRate = loanNumber(annualRate, 'Annual interest rate') / 1200;
  const principal = monthlyRate === 0 ? payment * months : payment * (1 - Math.pow(1 + monthlyRate, -months)) / monthlyRate;
  return { targetEMI: payment, principal, months, annualRate: Math.max(0, safeNum(annualRate)) };
};

export const calcBalanceTransfer = (outstandingPrincipal, currentRate, newRate, remainingMonths, transferFee = 0) => {
  loanNumber(outstandingPrincipal, 'Outstanding principal');
  loanNumber(currentRate, 'Current interest rate');
  loanNumber(newRate, 'New interest rate');
  loanNumber(transferFee, 'Transfer fee');
  const current = calcEMI(outstandingPrincipal, currentRate, remainingMonths);
  const proposed = calcEMI(outstandingPrincipal, newRate, remainingMonths);
  const fee = Math.max(0, safeNum(transferFee));
  const currentCost = current.totalPayment;
  const proposedCost = proposed.totalPayment + fee;
  return { currentEMI: current.emi, proposedEMI: proposed.emi, currentInterest: current.totalInterest, proposedInterest: proposed.totalInterest, transferFee: fee, currentCost, proposedCost, netSavings: currentCost - proposedCost, months: Math.max(1, Math.round(safeNum(remainingMonths, 1))) };
};

export const calcLoanRefinancing = (outstandingPrincipal, currentRate, newRate, currentMonths, newMonths, switchingFee = 0) => {
  loanNumber(outstandingPrincipal, 'Outstanding principal');
  loanNumber(currentRate, 'Current interest rate');
  loanNumber(newRate, 'New interest rate');
  loanNumber(switchingFee, 'Switching fee');
  const current = calcEMI(outstandingPrincipal, currentRate, currentMonths);
  const proposed = calcEMI(outstandingPrincipal, newRate, newMonths);
  const fee = Math.max(0, safeNum(switchingFee));
  const currentCost = current.totalPayment;
  const proposedCost = proposed.totalPayment + fee;
  return { currentEMI: current.emi, proposedEMI: proposed.emi, currentInterest: current.totalInterest, proposedInterest: proposed.totalInterest, switchingFee: fee, currentCost, proposedCost, netSavings: currentCost - proposedCost, currentMonths: Math.max(1, Math.round(safeNum(currentMonths, 1))), newMonths: Math.max(1, Math.round(safeNum(newMonths, 1))) };
};

export const calcPartPayment = (principal, annualRate, tenureMonths, paymentAmount, paymentMonth, chargePct = 0) => {
  const P = loanNumber(principal, 'Principal');
  const months = loanNumber(tenureMonths, 'Tenure in months', { min: 1, integer: true });
  const atMonth = loanNumber(paymentMonth, 'Payment month', { min: 1, integer: true });
  if (atMonth > months) throw new RangeError('Payment month must not exceed the loan tenure.');
  const amount = loanNumber(paymentAmount, 'Part payment amount');
  const r = loanNumber(annualRate, 'Annual interest rate') / 1200;
  loanNumber(chargePct, 'Prepayment charge');
  const base = calcEMI(P, annualRate, months);
  const baseAmortization = calcAmortization(P, annualRate, months);
  const baseInterest = baseAmortization.monthly.reduce((sum, item) => sum + item.interest, 0);
  let balance = P;
  let newInterest = 0;
  let applied = 0;
  let newMonths = 0;
  for (let month = 1; month <= months && balance > 0.005; month += 1) {
    const interest = balance * r;
    const principalPaid = Math.min(balance, Math.max(0, base.emi - interest));
    balance = Math.max(0, balance - principalPaid);
    newInterest += interest;
    if (month === atMonth && balance > 0) {
      applied = Math.min(amount, balance);
      balance -= applied;
    }
    newMonths = month;
  }
  const fee = applied * Math.max(0, safeNum(chargePct)) / 100;
  return { baseEMI: base.emi, baseInterest, newInterest, paymentAmount: applied, paymentMonth: atMonth, fee, newMonths, monthsSaved: Math.max(0, months - newMonths), netInterestSaved: Math.max(0, baseInterest - newInterest - fee), remainingBalance: balance };
};

export const calcSIP = (monthlyAmount, annualReturn, years, stepUpPct = 0) => {
  const p = Math.max(0, safeNum(monthlyAmount));
  const rM = Math.max(0, safeNum(annualReturn)) / 12 / 100;
  const y = Math.max(1, Math.round(safeNum(years, 1)));
  const step = Math.max(0, safeNum(stepUpPct)) / 100;
  let bal = 0;
  let inv = 0;
  let cur = p;
  const yearly = [];
  for (let yr = 1; yr <= y; yr++) {
    for (let m = 1; m <= 12; m++) {
      bal = (bal + cur) * (1 + rM);
      inv += cur;
    }
    yearly.push({ year: yr, invested: inv, value: bal, returns: Math.max(0, bal - inv) });
    cur *= 1 + step;
  }
  return { totalInvested: inv, maturityValue: bal, estimatedReturns: Math.max(0, bal - inv), yearly };
};

export const calcLumpsum = (principal, annualReturn, years, freq = 1) => {
  const P = Math.max(0, safeNum(principal));
  const r = Math.max(0, safeNum(annualReturn)) / 100;
  const t = Math.max(1, Math.round(safeNum(years, 1)));
  const n = Math.max(1, safeNum(freq, 1));
  const yearly = [];
  for (let yr = 1; yr <= t; yr++) {
    const value = P * Math.pow(1 + r / n, n * yr);
    yearly.push({ year: yr, invested: P, value, returns: Math.max(0, value - P) });
  }
  const finalVal = yearly[yearly.length - 1]?.value || P;
  return { totalInvested: P, maturityValue: finalVal, estimatedReturns: Math.max(0, finalVal - P), yearly };
};

export const calcSWP = (corpus, monthlyWithdrawal, annualReturn, years) => {
  let bal = Math.max(0, safeNum(corpus));
  const w = Math.max(0, safeNum(monthlyWithdrawal));
  const rM = Math.max(0, safeNum(annualReturn)) / 12 / 100;
  const months = Math.max(1, Math.round(safeNum(years, 10) * 12));
  let withdrawn = 0;
  let exhaustedMonth = null;
  const yearly = [];
  for (let m = 1; m <= months; m++) {
    bal = bal * (1 + rM);
    const take = Math.min(bal, w);
    bal -= take;
    withdrawn += take;
    if (bal <= 0.5 && exhaustedMonth === null) exhaustedMonth = m;
    if (m % 12 === 0) yearly.push({ year: m / 12, withdrawn, remaining: bal });
  }
  return { remaining: bal, withdrawn, exhaustedMonth, yearly };
};

export const calcRD = (monthly, rate, years) => {
  const P = Math.max(0, safeNum(monthly));
  const rM = Math.max(0, safeNum(rate)) / 12 / 100;
  const y = Math.max(1, Math.round(safeNum(years, 1)));
  let bal = 0;
  let inv = 0;
  const yearly = [];
  for (let m = 1; m <= y * 12; m++) {
    bal = (bal + P) * (1 + rM);
    inv += P;
    if (m % 12 === 0) yearly.push({ year: m / 12, invested: inv, value: bal, returns: Math.max(0, bal - inv) });
  }
  return { totalInvested: inv, maturityValue: bal, estimatedReturns: Math.max(0, bal - inv), yearly };
};

export const calcPPF = (annualDeposit, rate = 7.1, years = 15) => {
  const dep = Math.min(150000, Math.max(0, safeNum(annualDeposit)));
  const r = Math.max(0, safeNum(rate)) / 100;
  const y = Math.max(1, Math.round(safeNum(years, 15)));
  let bal = 0;
  let inv = 0;
  const yearly = [];
  for (let yr = 1; yr <= y; yr++) {
    bal = (bal + dep) * (1 + r);
    inv += dep;
    yearly.push({ year: yr, invested: inv, value: bal, returns: Math.max(0, bal - inv) });
  }
  return { totalInvested: inv, maturityValue: bal, estimatedReturns: Math.max(0, bal - inv), yearly };
};

export const calcNPS = (monthly, currAge, retAge, rate, annuityPct = 40) => {
  const yrs = Math.max(1, safeNum(retAge, 60) - safeNum(currAge, 30));
  const sip = calcSIP(monthly, rate, yrs, 0);
  const annCorpus = sip.maturityValue * (clamp(annuityPct, 40, 100) / 100);
  const lumpSum = sip.maturityValue - annCorpus;
  const estPension = (annCorpus * 0.06) / 12;
  return { ...sip, annCorpus, lumpSum, estPension };
};

export const calcEPF = (basicMonthly, empPct, erPct, growthPct, rate, years, epsPct = 8.33, epsWageCap = 15000) => {
  let bal = 0;
  let inv = 0;
  let epsTotal = 0;
  let basic = Math.max(0, safeNum(basicMonthly));
  const rM = Math.max(0, safeNum(rate)) / 12 / 100;
  const g = Math.max(0, safeNum(growthPct)) / 100;
  const y = Math.max(1, Math.round(safeNum(years, 15)));
  const yearly = [];
  for (let yr = 1; yr <= y; yr++) {
    const employeeContribution = basic * (Math.max(0, safeNum(empPct)) / 100);
    const employerTotal = basic * (Math.max(0, safeNum(erPct)) / 100);
    const epsContribution = Math.min(employerTotal, Math.min(basic, Math.max(0, safeNum(epsWageCap))) * (Math.max(0, safeNum(epsPct)) / 100));
    const employerEPF = employerTotal - epsContribution;
    const mContrib = employeeContribution + employerEPF;
    let accruedInterest = 0;
    for (let m = 1; m <= 12; m++) {
      accruedInterest += bal * rM;
      bal += mContrib;
      inv += mContrib;
      epsTotal += epsContribution;
    }
    bal += accruedInterest;
    yearly.push({ year: yr, invested: inv, value: bal, epsContributions: epsTotal, interestCredited: accruedInterest });
    basic *= 1 + g;
  }
  return { totalInvested: inv, maturityValue: bal, epsContributions: epsTotal, employeeAndEmployerEpf: inv, yearly };
};

export const calcXIRR = (cashflows) => {
  // cashflows: [{ amount: -100000, date: '2024-01-01' }, { amount: 125000, date: '2025-07-01' }]
  if (!Array.isArray(cashflows) || cashflows.length < 2) return { rate: null, error: 'Need at least 2 cash flows' };
  const parsed = cashflows
    .map((c) => ({ amt: safeNum(c.amount), t: new Date(c.date).getTime() }))
    .filter((c) => Number.isFinite(c.t) && c.amt !== 0)
    .sort((a, b) => a.t - b.t);
  if (parsed.length < 2) return { rate: null, error: 'Invalid dates or amounts' };
  const hasPos = parsed.some((c) => c.amt > 0);
  const hasNeg = parsed.some((c) => c.amt < 0);
  if (!hasPos || !hasNeg) return { rate: null, error: 'Include both outflows (-) and inflows (+)' };
  const t0 = parsed[0].t;
  const dayMs = 1000 * 60 * 60 * 24 * 365;
  const npv = (r) => parsed.reduce((s, c) => s + c.amt / Math.pow(1 + r, (c.t - t0) / dayMs), 0);
  const dnpv = (r) =>
    parsed.reduce((s, c) => {
      const yrs = (c.t - t0) / dayMs;
      return yrs === 0 ? s : s - (yrs * c.amt) / Math.pow(1 + r, yrs + 1);
    }, 0);
  let r = 0.12;
  for (let i = 0; i < 80; i++) {
    const f = npv(r);
    const df = dnpv(r);
    if (Math.abs(f) < 1e-6) return { rate: r * 100, error: null };
    if (df === 0) break;
    const next = r - f / df;
    if (next <= -0.99 || !Number.isFinite(next)) break;
    r = next;
  }
  const residual = npv(r);
  if (Number.isFinite(residual) && Math.abs(residual) < 1e-4) return { rate: r * 100, error: null };
  return { rate: null, error: 'Could not converge to a valid XIRR for these cash flows.' };
};

export const calcRetirement = (currAge, retAge, monthlyExp, infPct, preRetPct, postRetPct, existing) => {
  const yrs = Math.max(1, safeNum(retAge, 60) - safeNum(currAge, 30));
  const inf = Math.max(0, safeNum(infPct)) / 100;
  const preR = Math.max(0, safeNum(preRetPct)) / 100;
  const postR = Math.max(0, safeNum(postRetPct)) / 100;
  const futureMonthlyExp = safeNum(monthlyExp) * Math.pow(1 + inf, yrs);
  const annualExp = futureMonthlyExp * 12;
  const realR = (1 + postR) / (1 + inf) - 1;
  const requiredCorpus = Math.abs(realR) < 1e-4 ? annualExp * 25 : annualExp * ((1 - Math.pow(1 + realR, -25)) / realR);
  const fvExisting = safeNum(existing) * Math.pow(1 + preR, yrs);
  const shortfall = Math.max(0, requiredCorpus - fvExisting);
  const rM = preR / 12;
  const nM = yrs * 12;
  const requiredSIP = rM === 0 ? shortfall / nM : shortfall * (rM / (Math.pow(1 + rM, nM) - 1));
  return { yrs, futureMonthlyExp, requiredCorpus, fvExisting, shortfall, requiredSIP };
};

export const calcCAGR = (initialVal, finalVal, years) => {
  const result = returnMetrics(initialVal, finalVal, years);
  return { cagr: result.annualizedROIPercent, absGain: result.gain, absGainPct: result.totalROIPercent };
};

const TAX_RULES_BY_FY = {
  '2025-26': {
    act: 'Income-tax Act, 1961; AY 2026-27', newStandardDeduction: 75000, oldStandardDeduction: 50000,
    rebateLimit: 1200000, rebateMax: 60000, cess: 0.04,
    newSlabs: [{ limit: 400000, rate: 0 }, { limit: 800000, rate: 0.05 }, { limit: 1200000, rate: 0.1 }, { limit: 1600000, rate: 0.15 }, { limit: 2000000, rate: 0.2 }, { limit: 2400000, rate: 0.25 }, { limit: Infinity, rate: 0.3 }],
    oldSlabs: [{ limit: 250000, rate: 0 }, { limit: 500000, rate: 0.05 }, { limit: 1000000, rate: 0.2 }, { limit: Infinity, rate: 0.3 }],
    newSurcharge: [{ threshold: 5000000, rate: 0.1 }, { threshold: 10000000, rate: 0.15 }, { threshold: 20000000, rate: 0.25 }],
    oldSurcharge: [{ threshold: 5000000, rate: 0.1 }, { threshold: 10000000, rate: 0.15 }, { threshold: 20000000, rate: 0.25 }, { threshold: 50000000, rate: 0.37 }],
  },
  '2026-27': {
    act: 'Income-tax Act, 2025; Tax Year 2026-27', newStandardDeduction: 75000, oldStandardDeduction: 50000,
    rebateLimit: 1200000, rebateMax: 60000, cess: 0.04,
    newSlabs: [{ limit: 400000, rate: 0 }, { limit: 800000, rate: 0.05 }, { limit: 1200000, rate: 0.1 }, { limit: 1600000, rate: 0.15 }, { limit: 2000000, rate: 0.2 }, { limit: 2400000, rate: 0.25 }, { limit: Infinity, rate: 0.3 }],
    oldSlabs: [{ limit: 250000, rate: 0 }, { limit: 500000, rate: 0.05 }, { limit: 1000000, rate: 0.2 }, { limit: Infinity, rate: 0.3 }],
    newSurcharge: [{ threshold: 5000000, rate: 0.1 }, { threshold: 10000000, rate: 0.15 }, { threshold: 20000000, rate: 0.25 }],
    oldSurcharge: [{ threshold: 5000000, rate: 0.1 }, { threshold: 10000000, rate: 0.15 }, { threshold: 20000000, rate: 0.25 }, { threshold: 50000000, rate: 0.37 }],
  },
};

const taxAfterSurcharge = (tax, income, bands, taxAtThreshold) => {
  let band = null;
  for (const entry of bands) if (income > entry.threshold) band = entry;
  if (!band || tax <= 0) return tax;
  const withSurcharge = tax * (1 + band.rate);
  const marginalReliefLimit = taxAtThreshold(band.threshold) + (income - band.threshold);
  return Math.min(withSurcharge, marginalReliefLimit);
};

export const calcIncomeTax = (grossIncome, deductionsOld = 0, fy = '2025-26') => {
  const rules = TAX_RULES_BY_FY[fy] || TAX_RULES_BY_FY['2025-26'];
  const gross = Math.max(0, safeNum(grossIncome));
  const newTaxable = Math.max(0, gross - rules.newStandardDeduction);
  const newSlabs = rules.newSlabs;
  let newTax = 0;
  let prev = 0;
  const breakdown = [];
  for (const s of newSlabs) {
    if (newTaxable > prev) {
      const amt = Math.min(newTaxable, s.limit) - prev;
      const tax = amt * s.rate;
      newTax += tax;
      if (amt > 0) {
        breakdown.push({
          slab: s.limit === Infinity ? `Above ${formatCompactINR(prev)}` : `${formatCompactINR(prev)} – ${formatCompactINR(s.limit)}`,
          rate: `${(s.rate * 100).toFixed(0)}%`,
          amt,
          tax,
        });
      }
    }
    prev = s.limit;
  }
  const rebateLimit = rules.rebateLimit;
  const newRebate = newTaxable <= rebateLimit
    ? Math.min(newTax, rules.rebateMax)
    : Math.min(newTax, Math.max(0, newTax - (newTaxable - rebateLimit)));
  const newAfterRebate = Math.max(0, newTax - newRebate);
  const slabTax = (taxable, slabs) => {
    let total = 0;
    let lower = 0;
    for (const slab of slabs) {
      if (taxable > lower) total += (Math.min(taxable, slab.limit) - lower) * slab.rate;
      lower = slab.limit;
    }
    return total;
  };
  const newTaxWithSurcharge = taxAfterSurcharge(newAfterRebate, newTaxable, rules.newSurcharge, (threshold) => slabTax(threshold, newSlabs));
  const newTotal = newTaxWithSurcharge * (1 + rules.cess);

  const oldTaxable = Math.max(0, gross - rules.oldStandardDeduction - Math.max(0, safeNum(deductionsOld)));
  const oldSlabs = rules.oldSlabs;
  let oldTax = 0;
  const oldBreakdown = [];
  prev = 0;
  for (const s of oldSlabs) {
    if (oldTaxable > prev) {
      const amt = Math.min(oldTaxable, s.limit) - prev;
      const tax = amt * s.rate;
      oldTax += tax;
      if (amt > 0) oldBreakdown.push({ slab: s.limit === Infinity ? `Above ${formatCompactINR(prev)}` : `${formatCompactINR(prev)} - ${formatCompactINR(s.limit)}`, rate: `${(s.rate * 100).toFixed(0)}%`, amt, tax });
    }
    prev = s.limit;
  }
  const oldRebate = oldTaxable <= 500000 ? Math.min(oldTax, 12500) : 0;
  const oldAfterRebate = Math.max(0, oldTax - oldRebate);
  const oldTaxWithSurcharge = taxAfterSurcharge(oldAfterRebate, oldTaxable, rules.oldSurcharge, (threshold) => slabTax(threshold, oldSlabs));
  const oldTotal = oldTaxWithSurcharge * (1 + rules.cess);

  return {
    fy,
    taxAct: rules.act,
    gross,
    newTaxable,
    newRebate,
    newTotal,
    oldTaxable,
    oldRebate,
    oldTotal,
    newEff: gross > 0 ? (newTotal / gross) * 100 : 0,
    oldEff: gross > 0 ? (oldTotal / gross) * 100 : 0,
    recommended: newTotal <= oldTotal ? 'New Regime' : 'Old Regime',
    savings: Math.abs(oldTotal - newTotal),
    breakdown,
    oldBreakdown,
  };
};

export const calcGST = (amount, rate, mode = 'exclusive', supplyType = 'intra', discountPct = 0) => {
  const amt = Math.max(0, safeNum(amount));
  const r = Math.max(0, safeNum(rate));
  const discount = Math.min(100, Math.max(0, safeNum(discountPct)));
  const discountedAmount = amt * (1 - discount / 100);
  const base = mode === 'exclusive' ? discountedAmount : discountedAmount * 100 / (100 + r);
  const gst = mode === 'exclusive' ? base * r / 100 : discountedAmount - base;
  const intra = supplyType !== 'inter';
  return { base, gst, cgst: intra ? gst / 2 : 0, sgst: intra ? gst / 2 : 0, igst: intra ? 0 : gst, total: mode === 'exclusive' ? base + gst : discountedAmount, discountAmount: amt - discountedAmount };
};

export const calcHRA = (basicAnnual, hraRec, rentPaid, isMetro = true) => {
  const c1 = Math.max(0, safeNum(hraRec));
  const c2 = Math.max(0, safeNum(basicAnnual)) * (isMetro ? 0.5 : 0.4);
  const c3 = Math.max(0, safeNum(rentPaid) - safeNum(basicAnnual) * 0.1);
  const exempt = Math.min(c1, c2, c3);
  return { c1, c2, c3, exempt, taxable: Math.max(0, c1 - exempt) };
};

export const calcSalary = (ctc, basicPct = 40) => {
  const annual = Math.max(0, safeNum(ctc));
  const pct = clamp(basicPct, 25, 75) / 100;
  let gross = annual;
  let basic = gross * pct;
  let employerPF = 0;
  let gratuityComponent = 0;
  for (let i = 0; i < 12; i += 1) {
    basic = gross * pct;
    employerPF = Math.min(basic / 12 * 0.12, 1800) * 12;
    gratuityComponent = basic * 15 / 26 / 12;
    gross = Math.max(0, annual - employerPF - gratuityComponent);
  }
  basic = gross * pct;
  const employerEPSAnnual = Math.min(basic / 12, 15000) * 0.0833 * 12;
  const employerEPFAnnual = Math.max(0, employerPF - employerEPSAnnual);
  const employeePF = Math.min(basic / 12 * 0.12, 1800) * 12;
  const pt = 200 * 12;
  const hra = basic * 0.4;
  const special = Math.max(0, gross - basic - hra);
  const tax = calcIncomeTax(gross, 150000).newTotal;
  const inHandAnnual = Math.max(0, gross - employeePF - pt - tax);
  return {
    ctcAnnual: annual,
    grossAnnual: gross,
    grossM: gross / 12,
    basicAnnual: basic,
    basicM: basic / 12,
    hraAnnual: hra,
    hraM: hra / 12,
    specialAnnual: special,
    specialM: special / 12,
    employerPFAnnual: employerPF,
    employerEPSAnnual,
    employerEPFAnnual,
    employeePFAnnual: employeePF,
    gratuityComponentAnnual: gratuityComponent,
    pfM: employeePF / 12,
    ptM: 200,
    taxM: tax / 12,
    inHandM: inHandAnnual / 12,
    inHandAnnual,
  };
};

const PROPERTY_JURISDICTIONS = ['Maharashtra', 'Karnataka', 'Tamil Nadu', 'Delhi', 'Telangana', 'Gujarat', 'Uttar Pradesh', 'West Bengal'];

/* ============================================================================
 * 3. REGISTRY (10 MODULES, 35+ CALCULATORS)
 * ============================================================================ */

const CATEGORIES = [
  { id: 'loan', name: 'Loans', icon: Landmark },
  { id: 'investment', name: 'Investments', icon: TrendingUp },
  { id: 'tax', name: 'Indian Tax', icon: ShieldCheck },
  { id: 'salary', name: 'Salary', icon: Wallet },
  { id: 'savings', name: 'Savings & Plan', icon: PiggyBank },
  { id: 'property', name: 'Real Estate', icon: HomeIcon },
  { id: 'business', name: 'Business', icon: Briefcase },
  { id: 'currency', name: 'Currency', icon: Globe },
  { id: 'advanced', name: 'Advanced', icon: BarChart3 },
  { id: 'compare', name: 'Compare Studio', icon: Scale },
];

export const CALCULATORS = [
  // Loans (15)
  { id: 'emi', name: 'Personal Loan EMI', category: 'loan', popular: true, desc: 'Monthly repayment, total interest & full amortization schedule.', formula: 'EMI = P × r × (1+r)^n / ((1+r)^n - 1)' },
  { id: 'home-loan', name: 'Home Loan EMI', category: 'loan', popular: true, desc: 'Long-tenure mortgage EMI with yearly principal vs interest split.', formula: 'Reducing monthly compounding balance' },
  { id: 'car-loan', name: 'Car Loan EMI', category: 'loan', desc: 'Auto financing repayment schedule with processing fees.', formula: 'Reducing monthly compounding balance' },
  { id: 'bike-loan', name: 'Bike Loan EMI', category: 'loan', desc: 'Two-wheeler loan EMI and total borrowing cost.', formula: 'Reducing monthly compounding balance' },
  { id: 'education-loan', name: 'Education Loan', category: 'loan', desc: 'Student loan EMI estimator across study tenures.', formula: 'Reducing monthly compounding balance' },
  { id: 'gold-loan', name: 'Gold Loan EMI', category: 'loan', desc: 'Short-tenure gold-backed loan repayment estimator.', formula: 'Reducing monthly compounding balance' },
  { id: 'business-loan', name: 'Business Loan EMI', category: 'loan', desc: 'Working capital & term loan EMI calculator.', formula: 'Reducing monthly compounding balance' },
  { id: 'mortgage', name: 'Mortgage Calculator', category: 'loan', desc: 'Property-backed loan repayment & interest breakdown.', formula: 'Reducing monthly compounding balance' },
  { id: 'loan-eligibility', name: 'Loan Eligibility', category: 'loan', desc: 'Estimate maximum eligible loan from income & FOIR.', formula: 'Max EMI = Income × FOIR - Existing EMI' },
  { id: 'loan-prepayment', name: 'Loan Prepayment', category: 'loan', desc: 'Extra monthly & annual lump-sum savings with charges.', formula: 'Simulates accelerated principal reduction' },
  { id: 'balance-transfer', name: 'Balance Transfer', category: 'loan', desc: 'Compare remaining loan cost against a new rate at the same tenure.', formula: 'Current remaining payments - (new-rate payments + transfer fee)' },
  { id: 'refinancing', name: 'Loan Refinancing', category: 'loan', desc: 'Compare current and refinanced loan costs across different terms.', formula: 'Current remaining payments - (new-term payments + switching fee)' },
  { id: 'part-payment', name: 'Part Payment', category: 'loan', desc: 'One-time lump-sum impact on loan interest.', formula: 'Amortized interest before vs after one dated principal payment' },
  { id: 'reverse-emi', name: 'Reverse EMI', category: 'loan', desc: 'Find affordable loan principal from a target EMI.', formula: 'P = EMI × ((1+r)^n - 1) / (r × (1+r)^n)' },
  { id: 'flat-vs-reducing', name: 'Flat vs Reducing', category: 'loan', desc: 'Convert flat interest quotes into true reducing APR.', formula: 'Numerical EMI equivalence solver' },

  // Investments (14)
  { id: 'sip', name: 'SIP Calculator', category: 'investment', popular: true, desc: 'Project wealth creation with monthly SIPs & compounding.', formula: 'FV = P × [((1+i)^n - 1) / i] × (1+i)' },
  { id: 'step-up-sip', name: 'Step-Up SIP', category: 'investment', desc: 'Accelerate corpus by stepping up SIP annually.', formula: 'Annual % escalation on monthly SIP' },
  { id: 'lumpsum', name: 'Lumpsum Calculator', category: 'investment', desc: 'Future value of a one-time investment.', formula: 'FV = P × (1 + r/n)^(n×t)' },
  { id: 'swp', name: 'SWP Calculator', category: 'investment', desc: 'Systematic Withdrawal Plan & corpus longevity check.', formula: 'Monthly compounding minus withdrawal' },
  { id: 'stp', name: 'STP Estimator', category: 'investment', desc: 'Systematic Transfer Plan growth snapshot.', formula: 'Periodic transfer compounding' },
  { id: 'ppf', name: 'PPF Calculator', category: 'investment', desc: '15-year Public Provident Fund maturity estimate.', formula: 'Annual compounding (max ₹1.5L/yr)' },
  { id: 'fd', name: 'Fixed Deposit (FD)', category: 'investment', popular: true, desc: 'Quarterly compounded bank FD maturity value.', formula: 'A = P × (1 + r/4)^(4×t)' },
  { id: 'rd', name: 'Recurring Deposit (RD)', category: 'investment', desc: 'Monthly recurring deposit maturity & interest.', formula: 'Monthly compounding over tenure' },
  { id: 'ssy', name: 'Sukanya Samriddhi', category: 'investment', desc: 'Girl-child savings scheme long-term projection.', formula: 'Annual compounding over 21 yrs' },
  { id: 'nps', name: 'NPS Calculator', category: 'investment', desc: 'National Pension System corpus & monthly pension.', formula: 'SIP Corpus + Annuity split' },
  { id: 'epf', name: 'EPF Calculator', category: 'investment', desc: 'Estimated EPF account balance with a separate EPS contribution estimate.', formula: 'Employee PF + employer EPF share; EPS share reported separately; annual interest credit on monthly balances' },
  { id: 'retirement', name: 'Retirement Planner', category: 'investment', popular: true, desc: 'Inflation-adjusted retirement corpus & required SIP.', formula: 'PV of post-retirement real expenses' },
  { id: 'cagr', name: 'CAGR Calculator', category: 'investment', desc: 'Compound Annual Growth Rate of investments.', formula: '(Final / Initial)^(1/n) - 1' },
  { id: 'xirr', name: 'XIRR Calculator', category: 'investment', desc: 'Irregular cash-flow annualized return (Newton-Raphson).', formula: 'Σ CF_i / (1 + r)^((t_i - t_0)/365) = 0' },

  // Tax (7)
  { id: 'income-tax', name: 'Income Tax (India)', category: 'tax', popular: true, desc: 'FY 2025-26 & FY 2026-27 Old vs New Regime comparison.', formula: 'Slab tax - Rebate + Surcharge + 4% Cess' },
  { id: 'gst', name: 'GST Calculator', category: 'tax', popular: true, desc: 'Inclusive / Exclusive GST with CGST, SGST & IGST.', formula: 'Net × r% or Total / (1 + r/100)' },
  { id: 'hra', name: 'HRA Exemption', category: 'tax', desc: 'House Rent Allowance exemption under Old Regime.', formula: 'Min(HRA, 50%/40% Basic, Rent - 10% Basic)' },
  { id: 'tds', name: 'TDS Estimator', category: 'tax', desc: 'Arithmetic estimate using a user-entered rate; section-specific TDS rules are not modeled.', formula: 'Payment × User-entered estimate rate' },
  { id: 'capital-gains', name: 'Capital Gains Tax', category: 'tax', desc: 'Arithmetic estimate on a user-calculated gain and user-entered rate; asset-specific rules are not modeled.', formula: 'User-calculated gain × User-entered estimate rate' },
  { id: 'salary-tax', name: 'Salary Tax Check', category: 'tax', desc: 'Effective tax rate on annual salaried income.', formula: 'Total Tax / Gross Income' },
  { id: 'prof-tax', name: 'Professional Tax', category: 'tax', desc: 'Illustrative flat amount only; professional tax varies by state and applicable category.', formula: '₹200/month illustrative assumption × 12' },

  // Salary (9)
  { id: 'salary', name: 'CTC to In-Hand', category: 'salary', popular: true, desc: 'Illustrative salary structure and monthly take-home estimate.', formula: 'CTC − employer PF − gratuity accrual − employee PF − PT − estimated tax' },
  { id: 'salary-breakup', name: 'Salary Breakup', category: 'salary', desc: 'Illustrative gross cash salary, Basic, HRA, special allowance and employer components.', formula: 'CTC less assumed employer PF and gratuity accrual' },
  { id: 'salary-hike', name: 'Salary Hike', category: 'salary', desc: 'Revised annual and monthly salary after a percentage or fixed increase.', formula: 'Current salary + percentage or fixed increase' },
  { id: 'bonus', name: 'Bonus Estimator', category: 'salary', desc: 'Gross bonus from a percentage or fixed amount, before tax.', formula: 'Base salary × bonus % or fixed gross amount' },
  { id: 'gratuity', name: 'Gratuity Calculator', category: 'salary', desc: 'Illustrative gratuity under selected regular or fixed-term eligibility assumptions.', formula: '15/26 × last-drawn monthly wage × completed service years, subject to ₹20L cap' },
  { id: 'leave-encashment', name: 'Leave Encashment', category: 'salary', desc: 'Employer-policy payout estimate before tax.', formula: '(Monthly Basic + DA / 30) × unused leave days' },
  { id: 'overtime', name: 'Overtime Pay', category: 'salary', desc: 'Overtime estimate using entered hours and multiplier.', formula: 'Monthly wage / 208 × overtime hours × multiplier' },
  { id: 'hourly-salary', name: 'Hourly Salary', category: 'salary', desc: 'Hourly and daily equivalent using entered annual working hours.', formula: 'Annual salary / (hours per week × work weeks per year)' },
  { id: 'freelance', name: 'Freelance Income', category: 'salary', desc: 'Annual billings less entered business expenses, before tax.', formula: 'Gross billings − business expenses' },

  // Savings & Planning (6)
  { id: 'compound-interest', name: 'Compound Interest', category: 'savings', popular: true, desc: 'Compound growth estimate using quarterly compounding.', formula: 'A = P × (1 + r/4)^(4×t)' },
  { id: 'simple-interest', name: 'Simple Interest', category: 'savings', desc: 'Linear interest calculation without compounding.', formula: 'SI = (P × R × T) / 100' },
  { id: 'inflation', name: 'Inflation Calculator', category: 'savings', desc: 'Estimate future cost or reverse a future amount into today’s rupees.', formula: 'Forward: Present×(1+i)^t; reverse: Future/(1+i)^t' },
  { id: 'emergency-fund', name: 'Emergency Fund', category: 'savings', desc: 'Coverage target, current gap and monthly contribution timeline.', formula: 'Expenses×coverage months; gap/build months' },
  { id: 'goal-planner', name: 'Goal Savings', category: 'savings', desc: 'Monthly SIP needed for a target milestone.', formula: 'PMT for Target FV - Existing FV' },
  { id: 'net-worth', name: 'Net Worth', category: 'savings', desc: 'Categorized assets less categorized liabilities snapshot.', formula: 'Cash + investments + property + other assets − liabilities' },

  // Real Estate (4)
  { id: 'rental-yield', name: 'Rental Yield', category: 'property', desc: 'Gross and net rental yield from entered rent, occupancy and expenses.', formula: 'Annual Rent (and collected rent less entered expenses) / Property Value' },
  { id: 'stamp-duty', name: 'Stamp Duty & Reg.', category: 'property', desc: 'Illustrative estimate using manually entered local rates; not state-verified.', formula: 'Property Value × Entered Rates, with entered registration cap' },
  { id: 'rent-vs-buy', name: 'Rent vs Buy', category: 'property', desc: 'Scenario comparison of buyer equity and renter investments over entered assumptions.', formula: 'Future Property Value − Loan Balance vs Renter Portfolio' },
  { id: 'down-payment', name: 'Down Payment Plan', category: 'property', desc: 'Upfront cash estimate, loan amount, savings gap and monthly target.', formula: 'Down Payment + Estimated Acquisition Costs − Existing Savings' },

  // Business (3)
  { id: 'profit-loss', name: 'Profit & Loss', category: 'business', desc: 'Gross and operating profit with margins before income tax.', formula: 'Gross Profit = Revenue - COGS; Operating Profit = Gross Profit - Operating Expenses' },
  { id: 'break-even', name: 'Break-Even', category: 'business', desc: 'Contribution per unit, break-even units and revenue.', formula: 'Units = Ceiling(Fixed Costs / (Price - Variable Cost)) when contribution is positive' },
  { id: 'working-capital', name: 'Working Capital', category: 'business', desc: 'Net working capital and current ratio from entered totals.', formula: 'Current Assets - Current Liabilities; Current Assets / Current Liabilities' },

  // Currency (1)
  { id: 'currency', name: 'Currency Converter', category: 'currency', desc: 'Convert among supported currencies using a manually entered illustrative rate.', formula: 'Amount × target currency units per source currency unit' },

  // Advanced (3)
  { id: 'roi', name: 'ROI Calculator', category: 'advanced', desc: 'Total and annualized return from initial value, final value and holding period.', formula: 'Total ROI = (Final − Initial) / Initial; Annualized ROI = (Final / Initial)^(1 / years) − 1' },
  { id: 'stock-avg', name: 'Stock Average', category: 'advanced', desc: 'Quantity-weighted average purchase price across entered orders.', formula: 'Σ(Quantity × Price) / Σ(Quantity)' },
  { id: 'brokerage', name: 'Brokerage Estimator', category: 'advanced', desc: 'P&L less user-entered brokerage and additional cost estimates.', formula: 'Gross P&L − Entered Brokerage Estimate − Entered Additional Cost Estimate' },
];

const GUIDES = [
  { title: 'Understanding EMI & Reducing Balance', tag: 'Loans', time: '4 min', body: 'Every EMI splits into interest and principal. Early in a loan, interest dominates; over time, principal accelerates. Prepaying even small amounts early yields outsized interest savings.' },
  { title: 'SIP vs Lumpsum: Which Wins?', tag: 'Investing', time: '5 min', body: 'Lumpsum maximizes time in the market during rising trends, while SIP reduces timing risk through rupee-cost averaging and builds disciplined investing habits.' },
  { title: 'New vs Old Tax Regime (FY 2025-26 / 2026-27)', tag: 'Tax', time: '6 min', body: 'The New Regime offers lower slabs, a ₹75,000 standard deduction, and rebate up to ₹12L taxable income. Old Regime suits those with substantial HRA, 80C, 80D, and home loan deductions.' },
  { title: 'XIRR vs CAGR for Real Portfolios', tag: 'Advanced', time: '4 min', body: 'CAGR measures a single lump-sum from start to end. XIRR accounts for irregular dates of multiple SIPs, top-ups, and partial redemptions.' },
];

/* ============================================================================
 * 4. EMBLEM, INPUTS & KPI COMPONENTS (SWISS TERRACOTTA-COBALT)
 * ============================================================================ */

const EmblemIcon = () => (
  <svg width="34" height="34" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
    <circle cx="18" cy="18" r="18" fill="#D94E28" />
    <circle cx="18" cy="18" r="11" stroke="#FFFDF9" strokeWidth="2" strokeDasharray="4 3" />
    <path d="M12 21L17 15L21 19L25 13" stroke="#FFFDF9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SliderInput = ({ label, value, onChange, min, max, step = 1, prefix = '', suffix = '', dark }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between gap-2">
      <label className={`text-xs sm:text-sm font-semibold ${dark ? 'text-[#F4EFE6]' : 'text-[#141413]'}`}>{label}</label>
      <div className={`flex items-center rounded-lg border-[1.5px] px-2.5 py-1 transition focus-within:ring-2 focus-within:ring-[#D94E28]/30 ${dark ? 'bg-[#121110] border-[#F4EFE6]/20 text-[#F4EFE6]' : 'bg-[#F5F2EB] border-[#141413]/20 text-[#141413]'}`}>
        {prefix && <span className="text-xs font-bold opacity-60 mr-1">{prefix}</span>}
        <input
          type="number"
          aria-label={`${label} value`}
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => {
            const p = parseFloat(e.target.value);
            onChange(clamp(Number.isNaN(p) ? min : p, min, max));
          }}
          className="w-24 bg-transparent text-right text-sm font-bold tabular-nums outline-none"
        />
        {suffix && <span className="text-xs font-bold opacity-60 ml-1">{suffix}</span>}
      </div>
    </div>
    <input
      type="range"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={clamp(value, min, max)}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1.5 rounded-none cursor-pointer accent-[#D94E28] bg-[#141413]/15 dark:bg-[#F4EFE6]/20"
    />
  </div>
);

const KpiBox = ({ label, value, sub, tone = 'default', dark }) => {
  const styles =
    tone === 'accent'
      ? 'bg-[#D94E28] border-[#141413] text-[#FFFDF9] shadow-[4px_4px_0px_#141413]'
      : tone === 'cobalt'
      ? 'bg-[#2563EB] border-[#141413] text-white shadow-[4px_4px_0px_#141413]'
      : dark
      ? 'bg-[#121110] border-[#F4EFE6]/20 text-[#F4EFE6]'
      : 'bg-[#F5F2EB] border-[#141413]/20 text-[#141413]';
  return (
    <div className={`rounded-xl border-[1.5px] p-4 ${styles}`}>
      <div className={`text-[11px] font-bold uppercase tracking-wider ${tone === 'default' ? 'opacity-65' : 'text-white/85'}`}>{label}</div>
      <div className="text-xl sm:text-2xl font-black tracking-tight tabular-nums mt-1 truncate">{value}</div>
      {sub && <div className={`text-xs mt-1 ${tone === 'default' ? 'opacity-65' : 'text-white/90'}`}>{sub}</div>}
    </div>
  );
};

/* ============================================================================
 * 5. UNIVERSAL CALCULATOR WORKSPACE
 * ============================================================================ */

const CalculatorWorkspace = ({ calcId, dark, isFav, onToggleFav, onSave, onOpenCalc, notify, initialInputs }) => {
  const meta = CALCULATORS.find((c) => c.id === calcId) || CALCULATORS[0];
  const surface = dark ? 'bg-[#1D1B19] border-[#F4EFE6]/18' : 'bg-[#FFFDF9] border-[#141413]/18';
  const ink = dark ? '#F4EFE6' : '#141413';

  const [loanAmt, setLoanAmt] = useState(initialInputs?.loanAmt ?? (calcId === 'home-loan' ? 5000000 : calcId === 'car-loan' ? 900000 : 1200000));
  const [rate, setRate] = useState(initialInputs?.rate ?? (calcId === 'home-loan' ? 8.5 : calcId === 'car-loan' ? 9.2 : 10.5));
  const [newRate, setNewRate] = useState(initialInputs?.newRate ?? (calcId === 'balance-transfer' ? 8.5 : 9.5));
  const [years, setYears] = useState(initialInputs?.years ?? (calcId === 'home-loan' ? 20 : 5));
  const [refiYears, setRefiYears] = useState(5);
  const [fee, setFee] = useState(5000);
  const [extraM, setExtraM] = useState(5000);
  const [annualPre, setAnnualPre] = useState(50000);
  const [partPaymentAmount, setPartPaymentAmount] = useState(100000);
  const [partPaymentMonth, setPartPaymentMonth] = useState(12);
  const [penaltyPct, setPenaltyPct] = useState(0);
  const [targetEMI, setTargetEMI] = useState(25000);
  const [monthlyIncome, setMonthlyIncome] = useState(120000);
  const [existingEMI, setExistingEMI] = useState(10000);

  const [sipM, setSipM] = useState(initialInputs?.sipM ?? 15000);
  const [goalTarget, setGoalTarget] = useState(5000000);
  const [goalExisting, setGoalExisting] = useState(500000);
  const [stpSourceRate, setStpSourceRate] = useState(4);
  const [invRate, setInvRate] = useState(initialInputs?.invRate ?? (calcId === 'ppf' ? 7.1 : calcId === 'ssy' ? 8.2 : calcId === 'rd' ? 6.7 : calcId === 'epf' ? 8.25 : calcId === 'fd' ? 7.2 : 12));
  const [invYrs, setInvYrs] = useState(initialInputs?.invYrs ?? (calcId === 'ppf' ? 15 : calcId === 'ssy' ? 21 : 12));
  const [stepUp, setStepUp] = useState(calcId === 'step-up-sip' ? 10 : 0);
  const [lump, setLump] = useState(initialInputs?.lump ?? 500000);
  const [finalVal, setFinalVal] = useState(1500000);
  const [swpWithdraw, setSwpWithdraw] = useState(35000);
  const [currAge, setCurrAge] = useState(30);
  const [retAge, setRetAge] = useState(60);
  const [monthlyExp, setMonthlyExp] = useState(50000);
  const [emergencyCoverageMonths, setEmergencyCoverageMonths] = useState(6);
  const [emergencyBuildMonths, setEmergencyBuildMonths] = useState(12);
  const [inflation, setInflation] = useState(6);
  const [inflationMode, setInflationMode] = useState('forward');
  const [existing, setExisting] = useState(500000);
  const [netCash, setNetCash] = useState(500000);
  const [netInvestments, setNetInvestments] = useState(2500000);
  const [netProperty, setNetProperty] = useState(1500000);
  const [netOtherAssets, setNetOtherAssets] = useState(0);
  const [netMortgage, setNetMortgage] = useState(1400000);
  const [netCardDebt, setNetCardDebt] = useState(50000);
  const [netOtherDebt, setNetOtherDebt] = useState(50000);
  const [xirrFlows, setXirrFlows] = useState([
    { amount: -200000, date: '2023-01-15' },
    { amount: -100000, date: '2024-01-15' },
    { amount: 385000, date: '2026-12-15' },
  ]);

  const [income, setIncome] = useState(1500000);
  const [dedOld, setDedOld] = useState(250000);
  const [fy, setFy] = useState('2025-26');
  const [gstAmt, setGstAmt] = useState(10000);
  const [gstRate, setGstRate] = useState(18);
  const [gstMode, setGstMode] = useState('exclusive');
  const [gstSupplyType, setGstSupplyType] = useState('intra');
  const [gstDiscountPct, setGstDiscountPct] = useState(0);
  const [hraBasic, setHraBasic] = useState(600000);
  const [hraRec, setHraRec] = useState(240000);
  const [rentPaid, setRentPaid] = useState(300000);
  const [isMetro, setIsMetro] = useState(true);
  const [tdsRate, setTdsRate] = useState(10);

  const [ctc, setCtc] = useState(1200000);
  const [hikePct, setHikePct] = useState(15);
  const [hikeMode, setHikeMode] = useState('percentage');
  const [fixedHike, setFixedHike] = useState(100000);
  const [bonusMode, setBonusMode] = useState('percentage');
  const [bonusValue, setBonusValue] = useState(10);
  const [freelanceExpenses, setFreelanceExpenses] = useState(300000);
  const [hoursPerWeek, setHoursPerWeek] = useState(40);
  const [workWeeks, setWorkWeeks] = useState(52);
  const [overtimeMultiplier, setOvertimeMultiplier] = useState(2);
  const [gratuityType, setGratuityType] = useState('regular');
  const [basicDA, setBasicDA] = useState(55000);
  const [serviceYrs, setServiceYrs] = useState(7);

  const [assets, setAssets] = useState(4500000);
  const [liabilities, setLiabilities] = useState(1500000);
  const [propVal, setPropVal] = useState(7500000);
  const [mRent, setMRent] = useState(25000);
  const [stateName, setStateName] = useState('Maharashtra');
  const [rentalExpenses, setRentalExpenses] = useState(5000);
  const [rentalOccupancy, setRentalOccupancy] = useState(95);
  const [stampRate, setStampRate] = useState(6);
  const [registrationRate, setRegistrationRate] = useState(1);
  const [registrationCap, setRegistrationCap] = useState(30000);
  const [downPercent, setDownPercent] = useState(20);
  const [acquisitionPercent, setAcquisitionPercent] = useState(7);
  const [propertySavings, setPropertySavings] = useState(500000);
  const [purchaseMonths, setPurchaseMonths] = useState(24);
  const [mortgageRate, setMortgageRate] = useState(8.5);
  const [loanYears, setLoanYears] = useState(20);
  const [holdingYears, setHoldingYears] = useState(20);
  const [appreciationRate, setAppreciationRate] = useState(6);
  const [rentEscalation, setRentEscalation] = useState(5);
  const [maintenanceRate, setMaintenanceRate] = useState(1);
  const [transactionRate, setTransactionRate] = useState(7);
  const [investmentReturn, setInvestmentReturn] = useState(11);
  const [rev, setRev] = useState(2500000);
  const [cogs, setCogs] = useState(1200000);
  const [opEx, setOpEx] = useState(500000);
  const [fixedCost, setFixedCost] = useState(400000);
  const [sellPrice, setSellPrice] = useState(1200);
  const [varCost, setVarCost] = useState(700);
  const [cAmt, setCAmt] = useState(1000);
  const [cFrom, setCFrom] = useState('USD');
  const [cTo, setCTo] = useState('INR');
  const [manualRate, setManualRate] = useState('');
  const [buyP, setBuyP] = useState(500);
  const [sellP, setSellP] = useState(580);
  const [qty, setQty] = useState(100);
  const [orders, setOrders] = useState([{ q: 50, p: 1200 }, { q: 30, p: 1050 }]);
  const [brokeragePercent, setBrokeragePercent] = useState(0);
  const [additionalCostPercent, setAdditionalCostPercent] = useState(0);

  const [schedTab, setSchedTab] = useState('yearly');
  const [openFaq, setOpenFaq] = useState(0);

  const isLoanEMI = ['emi', 'home-loan', 'car-loan', 'bike-loan', 'education-loan', 'gold-loan', 'business-loan', 'mortgage'].includes(calcId);

  const data = useMemo(() => {
    if (isLoanEMI) {
      const r = calcEMI(loanAmt, rate, years * 12, fee);
      const a = calcAmortization(loanAmt, rate, years * 12);
      return {
        summary: `${formatINR(r.emi)}/mo`,
        primary: { label: 'Monthly EMI', val: formatINR(r.emi), sub: `${years * 12} months @ ${rate}% p.a.` },
        kpis: [
          { label: 'Principal', val: formatCompactINR(r.totalPrincipal), sub: `${r.principalPct.toFixed(1)}%` },
          { label: 'Total Interest', val: formatCompactINR(r.totalInterest), sub: `${r.interestPct.toFixed(1)}%` },
          { label: 'Total Cost (incl. fee)', val: formatCompactINR(r.totalCost), sub: `Fee: ${formatINR(fee)}` },
        ],
        pie: [{ name: 'Principal', value: Math.round(r.totalPrincipal) }, { name: 'Interest', value: Math.round(r.totalInterest) }],
        chart: 'bar',
        series: a.yearly.map((y) => ({ name: `Y${y.year}`, Principal: Math.round(y.principal), Interest: Math.round(y.interest) })),
        headers: schedTab === 'yearly' ? ['Year', 'Principal', 'Interest', 'Total Paid', 'Balance'] : ['Month', 'EMI', 'Principal', 'Interest', 'Balance'],
        rows: schedTab === 'yearly'
          ? a.yearly.map((y) => [`Year ${y.year}`, formatINR(y.principal), formatINR(y.interest), formatINR(y.payment), formatINR(y.closingBalance)])
          : a.monthly.map((m) => [`M${m.month}`, formatINR(m.emi), formatINR(m.principal), formatINR(m.interest), formatINR(m.closingBalance)]),
        raw: { loanAmt, rate, years },
      };
    }
    if (calcId === 'balance-transfer' || calcId === 'refinancing') {
      const result = calcId === 'balance-transfer'
        ? calcBalanceTransfer(loanAmt, rate, newRate, years * 12, fee)
        : calcLoanRefinancing(loanAmt, rate, newRate, years * 12, refiYears * 12, fee);
      const termLabel = calcId === 'balance-transfer' ? `${years}-year same-term offer` : `${years}-year current vs ${refiYears}-year new term`;
      return {
        summary: result.netSavings >= 0 ? `Net saving ${formatCompactINR(result.netSavings)}` : `Extra cost ${formatCompactINR(-result.netSavings)}`,
        primary: { label: 'Net Savings After Fees', val: formatINR(result.netSavings), sub: termLabel },
        kpis: [
          { label: 'Current EMI', val: formatINR(result.currentEMI) },
          { label: 'New EMI', val: formatINR(result.proposedEMI) },
          { label: 'Current vs New Interest', val: `${formatCompactINR(result.currentInterest)} / ${formatCompactINR(result.proposedInterest)}`, sub: `Fee: ${formatINR(fee)}` },
        ],
        chart: 'bar',
        series: [{ name: 'Current', Cost: Math.round(result.currentCost) }, { name: 'New + Fee', Cost: Math.round(result.proposedCost) }],
        headers: ['Scenario', 'EMI', 'Interest', 'Total Cost'],
        rows: [
          ['Current Loan', formatINR(result.currentEMI), formatINR(result.currentInterest), formatINR(result.currentCost)],
          ['New Loan + Fee', formatINR(result.proposedEMI), formatINR(result.proposedInterest), formatINR(result.proposedCost)],
        ],
        raw: { outstandingPrincipal: loanAmt, currentRate: rate, newRate, currentYears: years, newYears: calcId === 'refinancing' ? refiYears : years, fee },
      };
    }
    if (calcId === 'reverse-emi') {
      const maxP = calcReverseEMI(targetEMI, rate, years * 12).principal;
      return {
        summary: `Max Loan ${formatCompactINR(maxP)}`,
        primary: { label: 'Affordable Loan Amount', val: formatCompactINR(maxP), sub: `For ${formatINR(targetEMI)}/mo EMI` },
        kpis: [{ label: 'Target EMI', val: formatINR(targetEMI) }, { label: 'Tenure', val: `${years} yrs` }, { label: 'Rate', val: `${rate}%` }],
        raw: { targetEMI, rate, years },
      };
    }
    if (calcId === 'loan-eligibility') {
      const r = calcLoanEligibility(monthlyIncome, existingEMI, rate, years, 0.5);
      return {
        summary: `Eligible ${formatCompactINR(r.eligiblePrincipal)}`,
        primary: { label: 'Eligible Loan Amount', val: formatCompactINR(r.eligiblePrincipal), sub: `Max EMI capacity: ${formatINR(r.maxEMI)}/mo` },
        kpis: [{ label: 'Monthly Income', val: formatINR(monthlyIncome) }, { label: 'Existing EMI', val: formatINR(existingEMI) }, { label: 'FOIR Cap', val: '50%' }],
        raw: { monthlyIncome, existingEMI, rate, years },
      };
    }
    if (calcId === 'part-payment') {
      const r = calcPartPayment(loanAmt, rate, years * 12, partPaymentAmount, partPaymentMonth, penaltyPct);
      return {
        summary: `Net saved ${formatCompactINR(r.netInterestSaved)}`,
        primary: { label: 'Net Interest Saved', val: formatINR(r.netInterestSaved), sub: `One-time payment at month ${r.paymentMonth}` },
        kpis: [{ label: 'Original Interest', val: formatCompactINR(r.baseInterest) }, { label: 'Revised Interest', val: formatCompactINR(r.newInterest) }, { label: 'Prepayment Fee', val: formatINR(r.fee) }],
        raw: { loanAmt, rate, years, partPaymentAmount: r.paymentAmount, partPaymentMonth, penaltyPct },
      };
    }
    if (calcId === 'loan-prepayment') {
      const r = calcPrepayment(loanAmt, rate, years * 12, extraM, annualPre, penaltyPct);
      return {
        summary: `Net Saved ${formatCompactINR(r.netInterestSaved)}`,
        primary: { label: 'Net Interest Saved', val: formatINR(r.netInterestSaved), sub: `Tenure reduced by ${r.monthsSaved} months` },
        kpis: [{ label: 'Original Interest', val: formatCompactINR(r.baseInterest) }, { label: 'Revised Interest', val: formatCompactINR(r.newInterest) }, { label: 'Penalty Charge', val: formatINR(r.penalty) }],
        pie: [{ name: 'Revised Interest', value: Math.round(r.newInterest) }, { name: 'Saved', value: Math.round(r.netInterestSaved) }],
        raw: { loanAmt, rate, years, extraM, annualPre },
      };
    }
    if (calcId === 'flat-vs-reducing') {
      const r = calcFlatVsReducing(loanAmt, rate, years * 12);
      return {
        summary: `True APR ${r.effectiveReducingRate.toFixed(2)}%`,
        primary: { label: 'Effective Reducing Rate', val: formatPercent(r.effectiveReducingRate), sub: `vs ${rate}% quoted flat rate` },
        kpis: [{ label: 'Flat EMI', val: formatINR(r.flatEMI) }, { label: 'Reducing EMI', val: formatINR(r.reducingEMI) }, { label: 'Extra Interest', val: formatCompactINR(r.diff) }],
        pie: [{ name: 'Reducing Int.', value: Math.round(r.reducingInterest) }, { name: 'Extra Cost', value: Math.round(r.diff) }],
        raw: { loanAmt, rate, years },
      };
    }
    if (calcId === 'swp') {
      const r = calcSWP(lump, swpWithdraw, invRate, invYrs);
      return {
        summary: `Left ${formatCompactINR(r.remaining)}`,
        primary: { label: 'Remaining Corpus', val: formatINR(r.remaining), sub: r.exhaustedMonth ? `Exhausted at month ${r.exhaustedMonth}` : `Sustained ${invYrs} yrs` },
        kpis: [{ label: 'Initial Corpus', val: formatCompactINR(lump) }, { label: 'Total Withdrawn', val: formatCompactINR(r.withdrawn) }, { label: 'Monthly Draw', val: formatINR(swpWithdraw) }],
        chart: 'area',
        series: r.yearly.map((y) => ({ name: `Y${y.year}`, Remaining: Math.round(y.remaining), Withdrawn: Math.round(y.withdrawn) })),
        raw: { lump, swpWithdraw, invRate, invYrs },
      };
    }
    if (calcId === 'xirr') {
      const r = calcXIRR(xirrFlows);
      return {
        summary: r.error ? 'Check flows' : `XIRR ${r.rate.toFixed(2)}%`,
        primary: { label: 'Annualized XIRR', val: r.error ? 'Invalid' : formatPercent(r.rate), sub: r.error || 'Newton-Raphson converged' },
        kpis: [
          { label: 'Cash Flows', val: `${xirrFlows.length}` },
          { label: 'Net Flow', val: formatINR(xirrFlows.reduce((s, c) => s + safeNum(c.amount), 0)) },
          { label: 'Method', val: 'Day-365 IRR' },
        ],
        raw: { xirrFlows },
      };
    }
    if (calcId === 'nps') {
      const r = calcNPS(sipM, currAge, retAge, invRate, 40);
      return {
        summary: `Corpus ${formatCompactINR(r.maturityValue)}`,
        primary: { label: 'Est. Monthly Pension', val: formatINR(r.estPension), sub: `Total corpus: ${formatCompactINR(r.maturityValue)}` },
        kpis: [{ label: 'Lump-Sum (60%)', val: formatCompactINR(r.lumpSum) }, { label: 'Annuity (40%)', val: formatCompactINR(r.annCorpus) }, { label: 'Invested', val: formatCompactINR(r.totalInvested) }],
        pie: [{ name: 'Lump-Sum', value: Math.round(r.lumpSum) }, { name: 'Annuity', value: Math.round(r.annCorpus) }],
        raw: { sipM, currAge, retAge, invRate },
      };
    }
    if (calcId === 'epf') {
      const r = calcEPF(basicDA, 12, 12, 8, invRate, invYrs);
      return {
        summary: `EPF ${formatCompactINR(r.maturityValue)}`,
        primary: { label: 'Estimated EPF Balance', val: formatCompactINR(r.maturityValue), sub: `Over ${invYrs} years @ ${invRate}%` },
        kpis: [{ label: 'EPF Contributions', val: formatCompactINR(r.totalInvested) }, { label: 'Interest Gain', val: formatCompactINR(Math.max(0, r.maturityValue - r.totalInvested)) }, { label: 'Employer EPS (separate)', val: formatCompactINR(r.epsContributions), sub: 'Not included in EPF corpus' }],
        chart: 'area',
        series: r.yearly.map((y) => ({ name: `Y${y.year}`, Contributed: Math.round(y.invested), Balance: Math.round(y.value) })),
        note: 'Estimate assumes 12% employee and employer contributions, 8.33% employer EPS diversion capped at ₹15,000 pensionable monthly wage, contribution at month end, and annual interest credit. Employer EPS is reported separately; government EPS contributions, EPS pension, member-specific higher-wage options and eligibility rules are not modeled.',
        raw: { basicDA, invRate, invYrs },
      };
    }
    if (calcId === 'stp') {
      const r = stp(lump, sipM, stpSourceRate, invRate, invYrs);
      return {
        summary: `Transferred ${formatCompactINR(r.transferred)}`,
        primary: { label: 'Destination Value', val: formatINR(r.destinationValue), sub: `Source remaining: ${formatINR(r.sourceRemaining)}` },
        kpis: [{ label: 'Transferred', val: formatCompactINR(r.transferred) }, { label: 'Source Remaining', val: formatCompactINR(r.sourceRemaining) }, { label: 'Combined Value', val: formatCompactINR(r.totalValue) }],
        chart: 'area',
        series: r.yearly.map((y) => ({ name: `Y${y.year}`, Source: Math.round(y.source), Destination: Math.round(y.destination) })),
        raw: { sourceCorpus: lump, monthlyTransfer: sipM, stpSourceRate, destinationAnnualReturn: invRate, years: invYrs },
      };
    }
    if (calcId === 'goal-planner') {
      const r = goalSavings(goalTarget, goalExisting, invRate, invYrs);
      return {
        summary: `Save ${formatINR(r.monthlyContribution)}/mo`,
        primary: { label: 'Required Monthly Saving', val: formatINR(r.monthlyContribution), sub: `Target ${formatINR(r.target)} in ${invYrs} years` },
        kpis: [{ label: 'Target', val: formatCompactINR(r.target) }, { label: 'Existing FV', val: formatCompactINR(r.futureExisting) }, { label: 'Funding Gap', val: formatCompactINR(r.shortfall) }],
        note: 'Existing savings grows monthly at annual rate / 12. Future contributions are assumed at the start of each month (annuity due). Compounding frequency cannot be changed; fees and taxes are excluded.',
        raw: { goalTarget, goalExisting, invRate, invYrs },
      };
    }
    if (calcId === 'ssy') {
      const r = sukanyaSamriddhi(sipM, invRate, Math.max(21, invYrs));
      return {
        summary: `Maturity ${formatCompactINR(r.maturityValue)}`,
        primary: { label: 'Sukanya Maturity Value', val: formatINR(r.maturityValue), sub: `15-year deposits; ${Math.max(21, invYrs)}-year projection @ ${invRate}%` },
        kpis: [{ label: 'Total Invested', val: formatCompactINR(r.totalInvested) }, { label: 'Estimated Interest', val: formatCompactINR(r.estimatedReturns) }, { label: 'Deposit Cap', val: formatCompactINR(Math.min(150000, sipM * 12)) + '/yr' }],
        chart: 'area',
        series: r.yearly.map((y) => ({ name: `Y${y.year}`, Invested: Math.round(y.invested), Value: Math.round(y.value) })),
        headers: ['Year', 'Invested', 'Interest', 'Value'],
        rows: r.yearly.map((y) => [`Year ${y.year}`, formatINR(y.invested), formatINR(y.returns), formatINR(y.value)]),
        raw: { sipM, invRate, invYrs: Math.max(21, invYrs), contributionYears: 15 },
      };
    }
    if (['sip', 'step-up-sip', 'rd', 'ppf', 'lumpsum', 'fd', 'compound-interest'].includes(calcId)) {
      const r =
        ['sip', 'step-up-sip'].includes(calcId) ? calcSIP(sipM, invRate, invYrs, stepUp)
        : calcId === 'rd' ? recurringDeposit(sipM, invRate, invYrs)
        : calcId === 'ppf' ? ppf(sipM, invRate, invYrs)
        : calcLumpsum(lump, invRate, invYrs, calcId === 'fd' || calcId === 'compound-interest' ? 4 : 1);
      return {
        summary: `Maturity ${formatCompactINR(r.maturityValue)}`,
        primary: { label: 'Maturity Value', val: formatINR(r.maturityValue), sub: `Horizon: ${invYrs} years` },
        kpis: [
          { label: 'Invested', val: formatCompactINR(r.totalInvested) },
          { label: 'Est. Returns', val: formatCompactINR(r.estimatedReturns) },
          { label: 'Multiple', val: `${r.totalInvested > 0 ? (r.maturityValue / r.totalInvested).toFixed(2) : '0.00'}x` },
        ],
        pie: [{ name: 'Invested', value: Math.round(r.totalInvested) }, { name: 'Returns', value: Math.round(r.estimatedReturns) }],
        chart: 'area',
        series: r.yearly.map((y) => ({ name: `Y${y.year}`, Invested: Math.round(y.invested), Value: Math.round(y.value) })),
        headers: ['Year', 'Invested', 'Returns', 'Value'],
        rows: r.yearly.map((y) => [`Year ${y.year}`, formatINR(y.invested), formatINR(y.returns), formatINR(y.value)]),
        note: calcId === 'compound-interest' ? 'Lump-sum deposit with quarterly compounding; no periodic contributions, fees, taxes or inflation are included.' : undefined,
        raw: { sipM, lump, invRate, invYrs, stepUp },
      };
    }
    if (calcId === 'retirement') {
      const r = calcRetirement(currAge, retAge, monthlyExp, inflation, invRate, 7, existing);
      return {
        summary: `SIP ${formatINR(r.requiredSIP)}/mo`,
        primary: { label: 'Required Corpus', val: formatCompactINR(r.requiredCorpus), sub: `SIP needed: ${formatINR(r.requiredSIP)}/mo` },
        kpis: [{ label: 'Years Left', val: `${r.yrs} yrs` }, { label: 'FV Existing', val: formatCompactINR(r.fvExisting) }, { label: 'Future Expense', val: formatINR(r.futureMonthlyExp) }],
        pie: [{ name: 'Existing FV', value: Math.round(r.fvExisting) }, { name: 'Shortfall', value: Math.round(r.shortfall) }],
        raw: { currAge, retAge, monthlyExp, inflation, existing },
      };
    }
    if (calcId === 'cagr' || calcId === 'roi') {
      let r;
      try { r = returnMetrics(lump, finalVal, invYrs); }
      catch (error) { return { summary: 'Invalid return inputs', primary: { label: 'Return unavailable', val: 'Check inputs', sub: error.message }, kpis: [], raw: { lump, finalVal, invYrs, error: error.message } }; }
      return {
        summary: `${r.annualizedROIPercent.toFixed(2)}% p.a.`,
        primary: { label: calcId === 'roi' ? 'Annualized ROI' : 'CAGR', val: formatPercent(r.annualizedROIPercent), sub: `Total ROI: ${formatPercent(r.totalROIPercent)}; gain: ${formatINR(r.gain)}` },
        kpis: [{ label: 'Initial', val: formatCompactINR(r.initialValue) }, { label: 'Final', val: formatCompactINR(r.finalValue) }, { label: 'Duration', val: `${r.years} yrs` }],
        raw: r,
      };
    }
    if (['income-tax', 'salary-tax'].includes(calcId)) {
      const r = calcIncomeTax(income, dedOld, fy);
      return {
        summary: `${r.recommended} (${formatCompactINR(r.savings)} saved)`,
        primary: { label: `Lower: ${r.recommended}`, val: formatINR(Math.min(r.newTotal, r.oldTotal)), sub: `Saves ${formatINR(r.savings)} (FY ${fy})` },
        kpis: [{ label: 'New Regime', val: formatINR(r.newTotal), sub: `${r.newEff.toFixed(2)}%` }, { label: 'Old Regime', val: formatINR(r.oldTotal), sub: `${r.oldEff.toFixed(2)}%` }, { label: 'Post-Tax', val: formatCompactINR(income - Math.min(r.newTotal, r.oldTotal)) }],
        chart: 'bar',
        series: [{ name: 'New Regime', Tax: Math.round(r.newTotal) }, { name: 'Old Regime', Tax: Math.round(r.oldTotal) }],
        headers: ['Regime', 'Slab', 'Rate', 'Taxable', 'Tax'],
        rows: [...r.breakdown.map((b) => ['New', b.slab, b.rate, formatINR(b.amt), formatINR(b.tax)]), ...r.oldBreakdown.map((b) => ['Old', b.slab, b.rate, formatINR(b.amt), formatINR(b.tax)])],
        note: `${r.taxAct}. Estimate assumes a resident individual under 60 with salary income, standard deduction, and no special-rate income or additional deductions beyond the entered old-regime amount.`,
        raw: { income, dedOld, fy },
      };
    }
    if (calcId === 'gst') {
      const r = calcGST(gstAmt, gstRate, gstMode, gstSupplyType, gstDiscountPct);
      return {
        summary: `Total ${formatINR(r.total)}`,
        primary: { label: 'Total Amount', val: formatINR(r.total), sub: `GST ${gstRate}% (${gstMode}, ${gstSupplyType === 'intra' ? 'intra-state' : 'inter-state'})` },
        kpis: [{ label: 'Taxable Base', val: formatINR(r.base) }, { label: gstSupplyType === 'intra' ? 'CGST / SGST (each)' : 'IGST', val: formatINR(gstSupplyType === 'intra' ? r.cgst : r.igst) }, { label: 'Total GST', val: formatINR(r.gst) }],
        pie: [{ name: 'Base', value: Math.round(r.base) }, { name: 'GST', value: Math.round(r.gst) }],
        note: 'Select the applicable rate from the current HSN/SAC classification. Presets are examples, not a rate classification result. Discount is applied before GST.',
        raw: { gstAmt, gstRate, gstMode, gstSupplyType, gstDiscountPct },
      };
    }
    if (calcId === 'hra') {
      const r = calcHRA(hraBasic, hraRec, rentPaid, isMetro);
      return {
        summary: `Exempt ${formatINR(r.exempt)}`,
        primary: { label: 'HRA Exemption', val: formatINR(r.exempt), sub: `Taxable: ${formatINR(r.taxable)}` },
        kpis: [{ label: 'HRA Rec.', val: formatINR(r.c1) }, { label: isMetro ? '50% Basic' : '40% Basic', val: formatINR(r.c2) }, { label: 'Rent - 10%', val: formatINR(r.c3) }],
        raw: { hraBasic, hraRec, rentPaid, isMetro },
      };
    }
    if (calcId === 'tds' || calcId === 'capital-gains') {
      const tax = Math.max(0, income) * (tdsRate / 100);
      return {
        summary: `Tax ${formatINR(tax)}`,
        primary: { label: 'Estimated Tax', val: formatINR(tax), sub: `Net after tax: ${formatINR(Math.max(0, income - tax))}` },
        kpis: [{ label: 'Base Amount', val: formatCompactINR(income) }, { label: 'Rate', val: `${tdsRate}%` }, { label: 'Net', val: formatCompactINR(Math.max(0, income - tax)) }],
        raw: { income, tdsRate },
      };
    }
    if (calcId === 'prof-tax') {
      return {
        summary: '₹2,400 / yr',
        primary: { label: 'Est. Annual PT', val: formatINR(2400), sub: '₹200/month indicative slab' },
        kpis: [{ label: 'Monthly', val: formatINR(200) }, { label: 'Annual', val: formatINR(2400) }, { label: 'Deductible', val: 'Yes (Old)' }],
        raw: {},
      };
    }
    if (['salary', 'salary-breakup'].includes(calcId)) {
      const r = calcSalary(ctc, 40);
      return {
        summary: calcId === 'salary' ? `In-Hand ${formatINR(r.inHandM)}/mo` : `Gross salary ${formatINR(r.grossM)}/mo`,
        primary: { label: calcId === 'salary' ? 'Estimated Monthly Take-Home' : 'Annual Gross Cash Salary', val: formatINR(calcId === 'salary' ? r.inHandM : r.grossAnnual), sub: calcId === 'salary' ? `Annual take-home ${formatINR(r.inHandAnnual)}; estimated tax` : `Monthly gross ${formatINR(r.grossM)}; before employee deductions and tax` },
        kpis: calcId === 'salary'
          ? [{ label: 'Gross Cash Salary/mo', val: formatINR(r.grossM) }, { label: 'Estimated Income Tax/mo', val: formatINR(r.taxM) }, { label: 'Employee PF + PT/mo', val: formatINR(r.pfM + r.ptM) }]
          : [{ label: 'Basic / HRA / Special (annual)', val: `${formatINR(r.basicAnnual)} / ${formatINR(r.hraAnnual)} / ${formatINR(r.specialAnnual)}` }, { label: 'Employer PF / EPF / EPS (annual)', val: `${formatINR(r.employerPFAnnual)} / ${formatINR(r.employerEPFAnnual)} / ${formatINR(r.employerEPSAnnual)}` }, { label: 'Gratuity CTC component (annual)', val: formatINR(r.gratuityComponentAnnual) }],
        note: 'Illustrative structure: CTC includes employer PF and a 15/26 × monthly wage ÷ 12 gratuity accrual; basic is 40% of gross cash salary, HRA is 40% of basic, employer/employee PF use 12% capped at ₹1,800/month, and employer EPS is estimated at 8.33% up to ₹15,000 pensionable wage/month. PT is assumed ₹200/month. Actual employer plans, PF membership/wage rules, HRA, state PT and tax deductions differ. Tax uses the app estimate.',
        pie: calcId === 'salary' ? [{ name: 'Take-Home', value: Math.round(r.inHandM) }, { name: 'Tax', value: Math.round(r.taxM) }, { name: 'PF & PT', value: Math.round(r.pfM + r.ptM) }] : undefined,
        raw: { ctc, grossAnnual: r.grossAnnual, basicAnnual: r.basicAnnual, hraAnnual: r.hraAnnual, specialAnnual: r.specialAnnual, employerPFAnnual: r.employerPFAnnual, employerEPFAnnual: r.employerEPFAnnual, employerEPSAnnual: r.employerEPSAnnual, employeePFAnnual: r.employeePFAnnual, gratuityComponentAnnual: r.gratuityComponentAnnual, taxAnnual: r.taxM * 12, inHandAnnual: r.inHandAnnual },
      };
    }
    if (calcId === 'bonus') {
      const r = bonusEstimate(ctc, bonusMode, bonusValue);
      return { summary: `Gross bonus ${formatINR(r.grossBonus)}`, primary: { label: 'Estimated Gross Bonus', val: formatINR(r.grossBonus), sub: bonusMode === 'percentage' ? `${bonusValue}% of annual base salary` : 'Fixed gross amount' }, kpis: [{ label: 'Annual Base Salary', val: formatINR(ctc) }, { label: 'Monthly Equivalent', val: formatINR(r.grossBonus / 12) }], note: 'Gross bonus before payroll withholding and income tax; employer plan eligibility and bonus law are not modeled.', raw: { ctc, bonusMode, bonusValue, grossBonus: r.grossBonus } };
    }
    if (calcId === 'freelance') {
      const r = freelanceIncome(ctc, freelanceExpenses);
      return { summary: `Net before tax ${formatINR(r.annualNetBeforeTax)}`, primary: { label: 'Net Income Before Tax (annual)', val: formatINR(r.annualNetBeforeTax), sub: `Monthly equivalent ${formatINR(r.monthlyNetBeforeTax)}` }, kpis: [{ label: 'Gross Billings', val: formatINR(r.annualBillings) }, { label: 'Business Expenses', val: formatINR(r.annualExpenses) }], note: 'Simple annual billings less entered expenses. GST, presumptive taxation, deductible expense eligibility and income tax are not calculated.', raw: r };
    }
    if (calcId === 'salary-hike') {
      const r = salaryHike(ctc, hikeMode, hikeMode === 'percentage' ? hikePct : fixedHike);
      return {
        summary: `New annual ${formatINR(r.revisedAnnual)}`,
        primary: { label: 'Revised Annual Salary', val: formatINR(r.revisedAnnual), sub: `Revised monthly ${formatINR(r.revisedMonthly)}` },
        kpis: [{ label: 'Current Annual', val: formatINR(ctc) }, { label: 'Annual Increase', val: formatINR(r.increase) }, { label: 'Monthly Increase', val: formatINR(r.increaseMonthly) }],
        raw: { ctc, hikeMode, hikePct, fixedHike, increase: r.increase, revisedAnnual: r.revisedAnnual },
      };
    }
    if (calcId === 'gratuity') {
      const r = gratuityEstimate(basicDA, serviceYrs, gratuityType);
      return {
        summary: r.eligible ? formatINR(r.estimatedAmount) : 'Not eligible under selected assumption',
        primary: { label: 'Illustrative Gratuity', val: formatINR(r.estimatedAmount), sub: r.eligible ? `15/26 × monthly wage × ${r.completedYears} completed years; ₹20L modeled cap` : gratuityType === 'fixed-term' ? 'One completed year required for fixed-term employee assumption' : 'Five completed years required for regular employee assumption' },
        kpis: [{ label: 'Eligible (selected rule)', val: r.eligible ? 'Yes' : 'No' }, { label: 'Monthly Wage Input', val: formatINR(basicDA) }, { label: 'Service Years', val: `${r.completedYears}` }],
        note: 'Estimate assumes Code on Social Security wage base entered as monthly wages and ₹20L cap; government employee exemptions, partial-year/service rounding, death/disability exceptions and employer-specific terms are not modeled. Fixed-term eligibility is shown as a one-year assumption. Confirm applicable rules.',
        raw: { monthlyWages: basicDA, serviceYrs, gratuityType, gross: r.gross, cap: r.cap, amount: r.estimatedAmount },
      };
    }
    if (['leave-encashment', 'overtime', 'hourly-salary'].includes(calcId)) {
      const hourly = hourlySalary(ctc, hoursPerWeek, workWeeks);
      const leave = calcId === 'leave-encashment' ? leaveEncashment(basicDA, serviceYrs) : null;
      const overtime = calcId === 'overtime' ? overtimePay(basicDA, serviceYrs, overtimeMultiplier) : null;
      const amt = calcId === 'hourly-salary' ? hourly.hourly : calcId === 'overtime' ? overtime.payout : leave.payout;
      return {
        summary: formatINR(amt, 2),
        primary: { label: calcId === 'hourly-salary' ? 'Hourly Rate' : calcId === 'overtime' ? 'Overtime Pay Estimate' : 'Leave Payout Estimate', val: formatINR(amt, 2), sub: calcId === 'leave-encashment' ? `${serviceYrs} unused days at ${formatINR(leave.dailyRate, 2)}/day` : calcId === 'overtime' ? `${serviceYrs} hours at ${overtimeMultiplier}×` : `Annual salary: ${formatINR(ctc)}` },
        kpis: calcId === 'hourly-salary'
          ? [{ label: 'Hourly', val: formatINR(hourly.hourly, 2) }, { label: 'Daily (8h)', val: formatINR(hourly.dailyAtEightHours, 2) }, { label: 'Monthly', val: formatINR(hourly.monthly, 2) }]
          : [{ label: 'Monthly Wage Basis', val: formatINR(basicDA, 0) }, { label: calcId === 'overtime' ? 'Hours' : 'Leave Days', val: `${serviceYrs}` }, { label: 'Rate per Hour / Day', val: formatINR(calcId === 'overtime' ? overtime.hourlyRate : leave.dailyRate, 0) }],
        note: calcId === 'leave-encashment' ? 'Assumes employer-approved payout using monthly wage basis ÷ 30 × leave days. Tax exemption and employer policy are not calculated.' : calcId === 'overtime' ? 'Assumes entered monthly wage divided by 208 monthly work hours. Default 2× is the Code on Wages minimum for qualifying coverage; actual coverage and wage basis depend on employment and applicable rules.' : 'Annual salary divided by entered annual working hours; excludes paid leave, unpaid time, bonus and benefits.',
        raw: calcId === 'hourly-salary' ? { ctc, hoursPerWeek, workWeeks, ...hourly } : { basicDA, serviceYrs, overtimeMultiplier },
      };
    }
    if (calcId === 'simple-interest') {
      const r = simpleInterest(lump, invRate, invYrs);
      return {
        summary: `Total ${formatCompactINR(r.maturityValue)}`,
        primary: { label: 'Maturity Amount', val: formatINR(r.maturityValue), sub: `Simple interest: ${formatINR(r.interest)}` },
        kpis: [{ label: 'Principal', val: formatCompactINR(r.principal) }, { label: 'Interest', val: formatCompactINR(r.interest) }, { label: 'Rate', val: `${invRate}%` }],
        note: 'Simple interest is calculated on original principal only; no compounding or periodic contributions.',
        raw: { lump, invRate, invYrs },
      };
    }
    if (calcId === 'inflation') {
      const r = inflationProjection(lump, inflation, invYrs, inflationMode);
      return {
        summary: inflationMode === 'forward' ? `Future ${formatCompactINR(r.futureCost)}` : `Today ${formatCompactINR(r.presentValue)}`,
        primary: { label: inflationMode === 'forward' ? 'Estimated Future Cost' : 'Equivalent Value in Today’s Rupees', val: formatINR(inflationMode === 'forward' ? r.futureCost : r.presentValue), sub: `${invYrs} years at ${inflation}% annual inflation` },
        kpis: [{ label: inflationMode === 'forward' ? 'Present Cost' : 'Future Amount', val: formatCompactINR(lump) }, { label: 'Inflation', val: `${inflation}%` }, { label: 'Years', val: `${invYrs}` }],
        note: 'Constant annual inflation is assumed with annual compounding. This is a purchasing-power estimate, not a forecast.',
        raw: { lump, inflation, invYrs, inflationMode, result: inflationMode === 'forward' ? r.futureCost : r.presentValue },
      };
    }
    if (calcId === 'emergency-fund') {
      const r = emergencyFund(monthlyExp, emergencyCoverageMonths, existing, emergencyBuildMonths);
      return {
        summary: `Target ${formatCompactINR(r.target)}`,
        primary: { label: `${emergencyCoverageMonths}-Month Emergency Target`, val: formatINR(r.target), sub: r.fullyFunded ? 'Fully funded' : `Gap ${formatINR(r.gap)}; save ${formatINR(r.monthlyContribution)}/month for ${emergencyBuildMonths} months` },
        kpis: [{ label: 'Essential Expenses/mo', val: formatINR(monthlyExp) }, { label: 'Existing Savings', val: formatINR(existing) }, { label: 'Remaining Gap', val: formatINR(r.gap) }],
        note: 'Assumes no investment return or interest while building the fund. Choose essential expenses and a coverage target appropriate to your circumstances.',
        raw: { monthlyExp, emergencyCoverageMonths, existing, emergencyBuildMonths, target: r.target, gap: r.gap, monthlyContribution: r.monthlyContribution },
      };
    }
    if (calcId === 'net-worth' || calcId === 'working-capital') {
      const assetTotal = calcId === 'net-worth' ? netCash + netInvestments + netProperty + netOtherAssets : assets;
      const liabilityTotal = calcId === 'net-worth' ? netMortgage + netCardDebt + netOtherDebt : liabilities;
      const diff = assetTotal - liabilityTotal;
      const wc = calcId === 'working-capital' ? workingCapital(assets, liabilities) : null;
      return {
        summary: formatCompactINR(diff),
        primary: { label: calcId === 'net-worth' ? 'Net Worth' : 'Net Working Capital', val: formatINR(diff), sub: calcId === 'net-worth' ? `Assets ${formatINR(assetTotal)} less liabilities ${formatINR(liabilityTotal)}` : `Current ratio: ${wc.currentRatio === null ? 'N/A (no current liabilities)' : `${wc.currentRatio.toFixed(2)}:1`}` },
        kpis: calcId === 'net-worth'
          ? [{ label: 'Total Assets', val: formatINR(assetTotal) }, { label: 'Total Liabilities', val: formatINR(liabilityTotal) }, { label: 'Net Worth', val: formatINR(diff) }]
          : [{ label: 'Current Assets', val: formatCompactINR(assets) }, { label: 'Current Liabilities', val: formatCompactINR(liabilities) }, { label: 'Current Ratio', val: wc.currentRatio === null ? 'N/A' : `${wc.currentRatio.toFixed(2)}:1` }],
        pie: calcId === 'net-worth'
          ? [{ name: 'Cash', value: netCash }, { name: 'Investments', value: netInvestments }, { name: 'Property', value: netProperty }, { name: 'Other assets', value: netOtherAssets }]
          : [{ name: 'Current Assets', value: Math.round(assets) }, { name: 'Current Liabilities', value: Math.round(liabilities) }],
        headers: calcId === 'net-worth' ? ['Category', 'Amount'] : undefined,
        rows: calcId === 'net-worth' ? [['Cash', formatINR(netCash)], ['Investments', formatINR(netInvestments)], ['Property', formatINR(netProperty)], ['Other assets', formatINR(netOtherAssets)], ['Mortgage / loans', formatINR(netMortgage)], ['Credit card debt', formatINR(netCardDebt)], ['Other liabilities', formatINR(netOtherDebt)]] : undefined,
        raw: calcId === 'net-worth' ? { netCash, netInvestments, netProperty, netOtherAssets, netMortgage, netCardDebt, netOtherDebt, assetTotal, liabilityTotal, netWorth: diff } : wc,
      };
    }
    if (calcId === 'stamp-duty') {
      const estimate = stampDutyEstimate(propVal, stampRate, registrationRate, registrationCap);
      const { stampDuty: duty, registration: reg } = estimate;
      return {
        summary: `Estimate ${formatCompactINR(estimate.totalCharges)}`,
        primary: { label: 'Illustrative Charges', val: formatINR(estimate.totalCharges), sub: `${stateName}; verify current local rates` },
        kpis: [{ label: 'Entered duty estimate', val: formatINR(duty) }, { label: 'Entered registration estimate', val: formatINR(reg) }, { label: 'Price + estimates', val: formatCompactINR(estimate.totalAcquisitionCost) }],
        raw: { ...estimate, jurisdiction: stateName, statutoryStatus: 'Illustrative user-entered rates; not state-verified' },
      };
    }
    if (calcId === 'down-payment') {
      const plan = downPaymentPlan(propVal, downPercent, acquisitionPercent, propertySavings, purchaseMonths);
      return {
        summary: `Save ${formatINR(plan.monthlySaving)}/mo`,
        primary: { label: 'Monthly saving target', val: formatINR(plan.monthlySaving), sub: `Cash gap over ${purchaseMonths} months` },
        kpis: [{ label: 'Down payment', val: formatCompactINR(plan.downPayment) }, { label: 'Acquisition costs (estimate)', val: formatCompactINR(plan.acquisitionCosts) }, { label: 'Loan principal', val: formatCompactINR(plan.loanAmount) }, { label: 'Savings gap', val: formatCompactINR(plan.savingsGap) }],
        raw: plan,
      };
    }
    if (calcId === 'rental-yield') {
      const result = rentalYield(propVal, mRent, rentalExpenses, rentalOccupancy);
      return {
        summary: `Gross ${result.grossYield.toFixed(2)}% · net ${result.netYield.toFixed(2)}%`,
        primary: { label: 'Gross rental yield', val: formatPercent(result.grossYield), sub: `Net yield after entered occupancy and expenses: ${formatPercent(result.netYield)}` },
        kpis: [{ label: 'Annual gross rent', val: formatINR(result.annualGrossRent) }, { label: 'Collected rent estimate', val: formatINR(result.annualCollectedRent) }, { label: 'Annual expenses entered', val: formatINR(result.annualExpenses) }, { label: 'Net rent estimate', val: formatINR(result.annualNetRent) }],
        raw: { ...result, propertyValue: propVal, monthlyRent: mRent },
      };
    }
    if (calcId === 'rent-vs-buy') {
      const result = rentVsBuy({ propertyValue: propVal, monthlyRent: mRent, downPercent, mortgageRate, loanYears, holdingYears, appreciationRate, rentEscalationRate: rentEscalation, maintenancePercent: maintenanceRate, transactionCostPercent: transactionRate, investmentReturn });
      return {
        summary: result.advantage >= 0 ? 'Buying scenario higher' : 'Renting scenario higher',
        primary: { label: `${holdingYears}-year equity difference`, val: formatCompactINR(Math.abs(result.advantage)), sub: result.advantage >= 0 ? 'Buyer equity exceeds renter portfolio' : 'Renter portfolio exceeds buyer equity' },
        kpis: [{ label: 'Future property value', val: formatCompactINR(result.futurePropertyValue) }, { label: 'Buyer equity', val: formatCompactINR(result.buyerEquity) }, { label: 'Renter portfolio estimate', val: formatCompactINR(result.renterPortfolio) }, { label: 'Monthly EMI', val: formatINR(result.emi) }],
        headers: ['Year', 'Property value', 'Loan balance', 'Buyer equity', 'Renter portfolio'],
        rows: result.yearly.map((row) => [row.year, formatCompactINR(row.propertyValue), formatCompactINR(row.loanBalance), formatCompactINR(row.propertyValue - row.loanBalance), formatCompactINR(row.renterPortfolio)]),
        series: [{ name: 'Buyer equity', data: result.yearly.map((r) => Math.round(r.propertyValue - r.loanBalance)) }, { name: 'Renter portfolio', data: result.yearly.map((r) => Math.round(r.renterPortfolio)) }],
        raw: result,
      };
    }
    if (calcId === 'profit-loss') {
      const result = profitAndLoss(rev, cogs, opEx);
      return {
        summary: `Operating ${formatCompactINR(result.operatingProfit)}`,
        primary: { label: 'Operating Profit (pre-tax)', val: formatINR(result.operatingProfit), sub: `Gross profit: ${formatCompactINR(result.grossProfit)}` },
        kpis: [{ label: 'Revenue', val: formatCompactINR(result.revenue) }, { label: 'Gross Profit', val: formatCompactINR(result.grossProfit) }, { label: 'Gross Margin', val: `${result.grossMarginPercent.toFixed(1)}%` }, { label: 'Operating Profit (pre-tax)', val: formatCompactINR(result.operatingProfit) }, { label: 'Operating Margin (pre-tax)', val: `${result.operatingMarginPercent.toFixed(1)}%` }],
        raw: result,
      };
    }
    if (calcId === 'break-even') {
      const result = breakEven(fixedCost, sellPrice, varCost);
      const units = result.breakEvenUnits;
      return {
        summary: units === null ? 'No break-even at this contribution' : `${formatNumberIN(units)} units`,
        primary: { label: 'Break-Even Units', val: units === null ? 'Not reachable' : `${formatNumberIN(units)}`, sub: units === null ? 'Contribution per unit is zero or negative' : `Break-even revenue: ${formatINR(result.breakEvenRevenue)}` },
        kpis: [{ label: 'Contribution per Unit', val: formatINR(result.contributionPerUnit) }, { label: 'Fixed Costs', val: formatCompactINR(result.fixedCosts) }, { label: 'Break-Even Revenue', val: result.breakEvenRevenue === null ? 'Not reachable' : formatINR(result.breakEvenRevenue) }],
        raw: result,
      };
    }
    if (calcId === 'currency') {
      let result;
      try {
        result = currencyConversion(cAmt, cFrom, cTo, manualRate);
      } catch (error) {
        return { summary: 'Rate required', primary: { label: 'Conversion unavailable', val: 'Enter a valid rate', sub: error.message }, kpis: [], raw: { amount: cAmt, sourceCurrency: cFrom, targetCurrency: cTo, manualRate, error: error.message } };
      }
      const convertedDisplay = `${formatCurrencyAmount(result.convertedAmount, cTo)} (${cTo})`;
      return {
        summary: convertedDisplay,
        primary: { label: `Converted amount (${cTo})`, val: convertedDisplay, sub: result.rateSource },
        kpis: [{ label: 'Entered rate', val: result.rate.toPrecision(8) }, { label: 'Direction', val: `1 ${cFrom} = ${result.rate.toPrecision(8)} ${cTo}` }, { label: 'Input', val: `${formatCurrencyAmount(cAmt, cFrom)} (${cFrom})` }],
        raw: result,
      };
    }
    if (calcId === 'brokerage') {
      let result;
      try { result = brokerageEstimate(buyP, sellP, qty, brokeragePercent, additionalCostPercent); }
      catch (error) { return { summary: 'Invalid trade inputs', primary: { label: 'Estimate unavailable', val: 'Check inputs', sub: error.message }, kpis: [], raw: { buyP, sellP, qty, brokeragePercent, additionalCostPercent, error: error.message } }; }
      return {
        summary: `Net estimate ${formatINR(result.netProfitLoss, 2)}`,
        primary: { label: 'Net P&L estimate', val: formatINR(result.netProfitLoss, 2), sub: `Gross P&L ${formatINR(result.grossProfitLoss, 2)} less entered estimated costs ${formatINR(result.brokerage + result.additionalCosts, 2)}` },
        kpis: [{ label: 'Gross P&L', val: formatINR(result.grossProfitLoss, 2) }, { label: 'Turnover', val: formatINR(result.turnover, 2) }, { label: 'Brokerage entered', val: formatINR(result.brokerage, 2) }, { label: 'Additional cost estimate', val: formatINR(result.additionalCosts, 2) }],
        raw: result,
      };
    }
    let average;
    try { average = weightedAverageCost(orders); }
    catch (error) { return { summary: 'Invalid order inputs', primary: { label: 'Average unavailable', val: 'Check inputs', sub: error.message }, kpis: [], raw: { orders, error: error.message } }; }
    return {
      summary: average.averagePrice === null ? 'Add a positive quantity' : `Avg ${formatINR(average.averagePrice, 2)}`,
      primary: { label: 'Weighted Avg Price', val: average.averagePrice === null ? 'N/A' : formatINR(average.averagePrice, 2), sub: `${formatNumberIN(average.totalQuantity)} total shares` },
      kpis: [{ label: 'Shares', val: formatNumberIN(average.totalQuantity) }, { label: 'Cost', val: formatCompactINR(average.totalCost) }, { label: 'Orders', val: `${average.orders.length}` }],
      headers: ['Quantity', 'Price', 'Cost'],
      rows: average.orders.map((order) => [formatNumberIN(order.quantity), formatINR(order.price, 2), formatINR(order.cost, 2)]),
      raw: average,
    };
  }, [calcId, isLoanEMI, loanAmt, rate, newRate, years, refiYears, fee, extraM, annualPre, partPaymentAmount, partPaymentMonth, penaltyPct, targetEMI, monthlyIncome, existingEMI, sipM, goalTarget, goalExisting, stpSourceRate, invRate, invYrs, stepUp, lump, finalVal, swpWithdraw, currAge, retAge, monthlyExp, emergencyCoverageMonths, emergencyBuildMonths, inflation, inflationMode, existing, netCash, netInvestments, netProperty, netOtherAssets, netMortgage, netCardDebt, netOtherDebt, xirrFlows, income, dedOld, fy, gstAmt, gstRate, gstMode, gstSupplyType, gstDiscountPct, hraBasic, hraRec, rentPaid, isMetro, tdsRate, ctc, hikePct, hikeMode, fixedHike, bonusMode, bonusValue, freelanceExpenses, hoursPerWeek, workWeeks, overtimeMultiplier, gratuityType, basicDA, serviceYrs, assets, liabilities, propVal, mRent, stateName, rentalExpenses, rentalOccupancy, stampRate, registrationRate, registrationCap, downPercent, acquisitionPercent, propertySavings, purchaseMonths, mortgageRate, loanYears, holdingYears, appreciationRate, rentEscalation, maintenanceRate, transactionRate, investmentReturn, rev, cogs, opEx, fixedCost, sellPrice, varCost, cAmt, cFrom, cTo, manualRate, buyP, sellP, qty, brokeragePercent, additionalCostPercent, orders, schedTab]);

  const exportReport = async (format) => {
    const report = { title: `FINWise — ${meta.name}`, summary: data.summary, inputs: data.raw || {}, headers: data.headers || [], rows: data.rows || [] };
    try {
      if (format === 'pdf') triggerDownload(await createPdfBlob(report), `FINWise-${meta.id}.pdf`);
      else {
        const buffer = await createExcelBuffer(report);
        triggerDownload(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `FINWise-${meta.id}.xlsx`);
      }
      notify(`${format.toUpperCase()} report downloaded.`);
    } catch {
      notify(`${format.toUpperCase()} export failed. Please try again.`);
    }
  };

  const related = CALCULATORS.filter((c) => c.category === meta.category && c.id !== meta.id).slice(0, 3);
  const PIE_COLORS = ['#141413', '#D94E28', '#2563EB', '#65A30D'];

  const resetInputs = () => {
    setLoanAmt(calcId === 'home-loan' ? 5000000 : calcId === 'car-loan' ? 900000 : 1200000);
    setRate(calcId === 'home-loan' ? 8.5 : calcId === 'car-loan' ? 9.2 : 10.5); setNewRate(calcId === 'balance-transfer' ? 8.5 : 9.5); setRefiYears(5);
    setYears(calcId === 'home-loan' ? 20 : 5);
    setFee(5000); setExtraM(5000); setAnnualPre(50000); setPartPaymentAmount(100000); setPartPaymentMonth(12); setPenaltyPct(0); setTargetEMI(25000);
    setMonthlyIncome(120000); setExistingEMI(10000); setSipM(15000); setGoalTarget(5000000); setGoalExisting(500000);
    setStpSourceRate(4);
    setInvRate(calcId === 'ppf' ? 7.1 : calcId === 'ssy' ? 8.2 : calcId === 'rd' ? 6.7 : calcId === 'epf' ? 8.25 : calcId === 'fd' ? 7.2 : 12);
    setInvYrs(calcId === 'ppf' ? 15 : calcId === 'ssy' ? 21 : 12);
    setStepUp(calcId === 'step-up-sip' ? 10 : 0); setLump(500000); setFinalVal(1500000); setSwpWithdraw(35000);
    setCurrAge(30); setRetAge(60); setMonthlyExp(50000); setEmergencyCoverageMonths(6); setEmergencyBuildMonths(12); setInflation(6); setInflationMode('forward'); setExisting(500000); setNetCash(500000); setNetInvestments(2500000); setNetProperty(1500000); setNetOtherAssets(0); setNetMortgage(1400000); setNetCardDebt(50000); setNetOtherDebt(50000);
    setXirrFlows([{ amount: -200000, date: '2023-01-15' }, { amount: -100000, date: '2024-01-15' }, { amount: 385000, date: '2026-12-15' }]);
    setIncome(1500000); setDedOld(250000); setFy('2025-26'); setGstAmt(10000); setGstRate(18); setGstMode('exclusive'); setGstSupplyType('intra'); setGstDiscountPct(0);
    setHraBasic(600000); setHraRec(240000); setRentPaid(300000); setIsMetro(true); setTdsRate(10);
    setCtc(1200000); setHikePct(15); setHikeMode('percentage'); setFixedHike(100000); setBonusMode('percentage'); setBonusValue(10); setFreelanceExpenses(300000); setHoursPerWeek(40); setWorkWeeks(52); setOvertimeMultiplier(2); setGratuityType('regular'); setBasicDA(55000); setServiceYrs(7); setAssets(4500000); setLiabilities(1500000);
    setPropVal(7500000); setMRent(25000); setStateName('Maharashtra'); setRentalExpenses(5000); setRentalOccupancy(95); setStampRate(6); setRegistrationRate(1); setRegistrationCap(30000); setDownPercent(20); setAcquisitionPercent(7); setPropertySavings(500000); setPurchaseMonths(24); setMortgageRate(8.5); setLoanYears(20); setHoldingYears(20); setAppreciationRate(6); setRentEscalation(5); setMaintenanceRate(1); setTransactionRate(7); setInvestmentReturn(11); setRev(2500000); setCogs(1200000); setOpEx(500000);
    setFixedCost(400000); setSellPrice(1200); setVarCost(700); setCAmt(1000); setCFrom('USD'); setCTo('INR'); setManualRate('');
    setBuyP(500); setSellP(580); setQty(100); setBrokeragePercent(0); setAdditionalCostPercent(0); setOrders([{ q: 50, p: 1200 }, { q: 30, p: 1050 }]); setSchedTab('yearly');
    notify('All inputs reset to defaults.');
  };

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className={`rounded-2xl border-[1.5px] p-6 shadow-[4px_4px_0px_#141413] dark:shadow-[4px_4px_0px_#D94E28] flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${surface}`}>
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#D94E28] text-white text-[11px] font-black uppercase tracking-widest mb-2">
            {CATEGORIES.find((c) => c.id === meta.category)?.name}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight" style={{ fontFamily: 'Georgia, Cambria, serif' }}>
            {meta.name}
          </h1>
          <p className="text-sm opacity-75 mt-1">{meta.desc}</p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button onClick={() => onToggleFav(meta.id)} className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-[1.5px] text-xs font-bold ${isFav ? 'bg-[#D97706] text-white border-[#141413]' : surface}`}>
            <Star size={14} fill={isFav ? 'currentColor' : 'none'} /> {isFav ? 'Favorited' : 'Favorite'}
          </button>
          <button onClick={() => onSave(meta, data.raw, data.summary)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border-[1.5px] border-[#141413] bg-[#2563EB] text-white text-xs font-bold shadow-[2px_2px_0px_#141413]">
            <Save size={14} /> Save
          </button>
          <button onClick={() => window.print()} className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-[1.5px] text-xs font-bold ${surface}`}>
            <Printer size={14} /> Print
          </button>
          <button onClick={() => exportReport('pdf')} className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-[1.5px] text-xs font-bold ${surface}`}>
            <Download size={14} /> PDF
          </button>
          <button onClick={() => exportReport('excel')} className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-[1.5px] text-xs font-bold ${surface}`}>
            <Download size={14} /> Excel
          </button>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className={`lg:col-span-5 rounded-2xl border-[1.5px] p-6 space-y-4 h-fit ${surface}`}>
          <div className="flex items-center justify-between border-b border-current/15 pb-3">
            <h2 className="font-black text-xs uppercase tracking-widest">Inputs & Assumptions</h2>
            <button onClick={resetInputs} className="text-xs font-bold text-[#D94E28] flex items-center gap-1">
              <RotateCcw size={13} /> Reset
            </button>
          </div>

          {isLoanEMI && (
            <>
              <SliderInput label="Loan Amount" value={loanAmt} onChange={setLoanAmt} min={50000} max={20000000} step={50000} prefix="₹" dark={dark} />
              <SliderInput label="Interest Rate (p.a.)" value={rate} onChange={setRate} min={0} max={30} step={0.1} suffix="%" dark={dark} />
              <SliderInput label="Tenure" value={years} onChange={setYears} min={1} max={35} suffix=" yrs" dark={dark} />
              <SliderInput label="Processing Fee" value={fee} onChange={setFee} min={0} max={100000} step={500} prefix="₹" dark={dark} />
            </>
          )}
          {calcId === 'reverse-emi' && (
            <>
              <SliderInput label="Target Monthly EMI" value={targetEMI} onChange={setTargetEMI} min={2000} max={500000} step={1000} prefix="₹" dark={dark} />
              <SliderInput label="Interest Rate" value={rate} onChange={setRate} min={0} max={25} step={0.1} suffix="%" dark={dark} />
              <SliderInput label="Tenure" value={years} onChange={setYears} min={1} max={30} suffix=" yrs" dark={dark} />
            </>
          )}
          {calcId === 'loan-eligibility' && (
            <>
              <SliderInput label="Monthly Net Income" value={monthlyIncome} onChange={setMonthlyIncome} min={20000} max={1000000} step={5000} prefix="₹" dark={dark} />
              <SliderInput label="Existing EMIs" value={existingEMI} onChange={setExistingEMI} min={0} max={300000} step={2000} prefix="₹" dark={dark} />
              <SliderInput label="Rate" value={rate} onChange={setRate} min={6} max={20} step={0.1} suffix="%" dark={dark} />
              <SliderInput label="Tenure" value={years} onChange={setYears} min={1} max={30} suffix=" yrs" dark={dark} />
            </>
          )}
          {['loan-prepayment', 'flat-vs-reducing'].includes(calcId) && (
            <>
              <SliderInput label="Principal" value={loanAmt} onChange={setLoanAmt} min={50000} max={20000000} step={50000} prefix="₹" dark={dark} />
              <SliderInput label="Interest Rate" value={rate} onChange={setRate} min={0} max={30} step={0.1} suffix="%" dark={dark} />
              <SliderInput label="Tenure" value={years} onChange={setYears} min={1} max={30} suffix=" yrs" dark={dark} />
            </>
          )}
          {calcId === 'loan-prepayment' && (
            <>
              <SliderInput label="Extra Monthly" value={extraM} onChange={setExtraM} min={0} max={100000} step={1000} prefix="₹" dark={dark} />
              <SliderInput label="Annual Lump-Sum" value={annualPre} onChange={setAnnualPre} min={0} max={500000} step={5000} prefix="₹" dark={dark} />
              <SliderInput label="Prepayment Charge" value={penaltyPct} onChange={setPenaltyPct} min={0} max={5} step={0.25} suffix="%" dark={dark} />
            </>
          )}
          {calcId === 'part-payment' && (
            <>
              <SliderInput label="Principal" value={loanAmt} onChange={setLoanAmt} min={50000} max={20000000} step={50000} prefix="₹" dark={dark} />
              <SliderInput label="Interest Rate" value={rate} onChange={setRate} min={0} max={30} step={0.1} suffix="%" dark={dark} />
              <SliderInput label="Tenure" value={years} onChange={setYears} min={1} max={30} suffix=" yrs" dark={dark} />
              <SliderInput label="One-Time Part Payment" value={partPaymentAmount} onChange={setPartPaymentAmount} min={0} max={5000000} step={10000} prefix="₹" dark={dark} />
              <SliderInput label="Payment Month" value={partPaymentMonth} onChange={setPartPaymentMonth} min={1} max={years * 12} dark={dark} />
              <SliderInput label="Prepayment Charge" value={penaltyPct} onChange={setPenaltyPct} min={0} max={5} step={0.25} suffix="%" dark={dark} />
            </>
          )}
          {['balance-transfer', 'refinancing'].includes(calcId) && (
            <>
              <SliderInput label="Outstanding Principal" value={loanAmt} onChange={setLoanAmt} min={50000} max={20000000} step={50000} prefix="₹" dark={dark} />
              <SliderInput label="Current Interest Rate" value={rate} onChange={setRate} min={0} max={30} step={0.1} suffix="%" dark={dark} />
              <SliderInput label="New Interest Rate" value={newRate} onChange={setNewRate} min={0} max={30} step={0.1} suffix="%" dark={dark} />
              <SliderInput label="Current Remaining Tenure" value={years} onChange={setYears} min={1} max={30} suffix=" yrs" dark={dark} />
              {calcId === 'refinancing' && <SliderInput label="New Loan Tenure" value={refiYears} onChange={setRefiYears} min={1} max={30} suffix=" yrs" dark={dark} />}
              <SliderInput label={calcId === 'balance-transfer' ? 'Transfer Fee' : 'Switching Fee'} value={fee} onChange={setFee} min={0} max={200000} step={1000} prefix="₹" dark={dark} />
            </>
          )}
          {['sip', 'step-up-sip', 'rd', 'ppf', 'ssy', 'nps'].includes(calcId) && (
            <SliderInput label="Monthly Contribution" value={sipM} onChange={setSipM} min={500} max={200000} step={500} prefix="₹" dark={dark} />
          )}
          {calcId === 'goal-planner' && <>
            <SliderInput label="Target Amount" value={goalTarget} onChange={setGoalTarget} min={100000} max={50000000} step={100000} prefix="Rs " dark={dark} />
            <SliderInput label="Existing Savings" value={goalExisting} onChange={setGoalExisting} min={0} max={20000000} step={50000} prefix="Rs " dark={dark} />
          </>}
          {calcId === 'stp' && <>
            <SliderInput label="Source Fund Corpus" value={lump} onChange={setLump} min={10000} max={50000000} step={10000} prefix="Rs " dark={dark} />
            <SliderInput label="Monthly Transfer" value={sipM} onChange={setSipM} min={500} max={500000} step={500} prefix="Rs " dark={dark} />
            <SliderInput label="Source Fund Return" value={stpSourceRate} onChange={setStpSourceRate} min={0} max={15} step={0.1} suffix="%" dark={dark} />
          </>}
          {['sip', 'step-up-sip'].includes(calcId) && (
            <SliderInput label="Annual Step-Up" value={stepUp} onChange={setStepUp} min={0} max={30} step={1} suffix="%" dark={dark} />
          )}
          {['lumpsum', 'fd', 'swp', 'compound-interest', 'simple-interest', 'inflation', 'cagr', 'roi'].includes(calcId) && (
            <SliderInput label={calcId === 'inflation' && inflationMode === 'reverse' ? 'Future Amount' : calcId === 'inflation' ? 'Present Cost' : ['roi', 'cagr'].includes(calcId) ? 'Initial Value' : 'Principal / Initial'} value={lump} onChange={setLump} min={['compound-interest', 'simple-interest', 'inflation', 'roi', 'cagr'].includes(calcId) ? 0 : 10000} max={20000000} step={10000} prefix="₹" dark={dark} />
          )}
          {calcId === 'swp' && <SliderInput label="Monthly Withdrawal" value={swpWithdraw} onChange={setSwpWithdraw} min={2000} max={300000} step={1000} prefix="₹" dark={dark} />}
          {['cagr', 'roi'].includes(calcId) && <SliderInput label="Final Value" value={finalVal} onChange={setFinalVal} min={0} max={50000000} step={10000} prefix="₹" dark={dark} />}
          {['sip', 'step-up-sip', 'rd', 'ppf', 'ssy', 'stp', 'goal-planner', 'nps', 'epf', 'lumpsum', 'fd', 'swp', 'compound-interest', 'simple-interest', 'retirement'].includes(calcId) && (
            <SliderInput label="Expected Return" value={invRate} onChange={setInvRate} min={calcId === 'goal-planner' || calcId === 'compound-interest' || calcId === 'simple-interest' ? 0 : 1} max={30} step={0.1} suffix="%" dark={dark} />
          )}
          {['sip', 'step-up-sip', 'rd', 'ppf', 'ssy', 'stp', 'goal-planner', 'epf', 'lumpsum', 'fd', 'swp', 'compound-interest', 'simple-interest', 'inflation', 'cagr', 'roi'].includes(calcId) && (
            <SliderInput label="Duration" value={invYrs} onChange={setInvYrs} min={calcId === 'ppf' ? 15 : calcId === 'ssy' ? 21 : ['roi', 'cagr'].includes(calcId) ? 0 : 1} max={calcId === 'ppf' || calcId === 'ssy' ? 50 : 40} suffix=" yrs" dark={dark} />
          )}
          {calcId === 'epf' && <SliderInput label="Monthly Basic Salary" value={basicDA} onChange={setBasicDA} min={10000} max={300000} step={2000} prefix="₹" dark={dark} />}
          {calcId === 'retirement' && (
            <>
              <SliderInput label="Current Age" value={currAge} onChange={setCurrAge} min={18} max={60} suffix=" yrs" dark={dark} />
              <SliderInput label="Retirement Age" value={retAge} onChange={setRetAge} min={40} max={75} suffix=" yrs" dark={dark} />
              <SliderInput label="Monthly Expenses" value={monthlyExp} onChange={setMonthlyExp} min={10000} max={400000} step={5000} prefix="₹" dark={dark} />
              <SliderInput label="Inflation" value={inflation} onChange={setInflation} min={2} max={12} step={0.5} suffix="%" dark={dark} />
              <SliderInput label="Existing Savings" value={existing} onChange={setExisting} min={0} max={20000000} step={50000} prefix="₹" dark={dark} />
            </>
          )}
          {calcId === 'xirr' && (
            <div className="space-y-2">
              {xirrFlows.map((cf, i) => (
                <div key={i} className="grid grid-cols-12 gap-2">
                  <input type="number" value={cf.amount} onChange={(e) => { const c = [...xirrFlows]; c[i].amount = safeNum(e.target.value); setXirrFlows(c); }} className={`col-span-6 p-2 rounded-lg border text-xs font-bold tabular-nums ${surface}`} placeholder="Amount (+/-)" />
                  <input type="date" value={cf.date} onChange={(e) => { const c = [...xirrFlows]; c[i].date = e.target.value; setXirrFlows(c); }} className={`col-span-4 p-2 rounded-lg border text-xs ${surface}`} />
                  <button onClick={() => xirrFlows.length > 2 && setXirrFlows(xirrFlows.filter((_, idx) => idx !== i))} className="col-span-2 text-[#D94E28] flex justify-center items-center"><Trash2 size={14} /></button>
                </div>
              ))}
              <button onClick={() => setXirrFlows([...xirrFlows, { amount: 50000, date: '2026-12-22' }])} className="w-full py-2 rounded-lg border-[1.5px] border-dashed border-[#D94E28] text-[#D94E28] text-xs font-bold">+ Add Cash Flow</button>
            </div>
          )}
          {['income-tax', 'salary-tax', 'tds', 'capital-gains'].includes(calcId) && (
            <>
              {['income-tax', 'salary-tax'].includes(calcId) && <div className="grid grid-cols-2 gap-2">
                {['2025-26', '2026-27'].map((y) => (
                  <button key={y} onClick={() => setFy(y)} className={`py-2 rounded-lg text-xs font-black border-[1.5px] ${fy === y ? 'bg-[#D94E28] text-white border-[#141413]' : surface}`}>{y === '2026-27' ? 'Tax Year' : 'FY'} {y}</button>
                ))}
              </div>}
              <SliderInput label={calcId === 'tds' ? 'Payment Subject to TDS' : calcId === 'capital-gains' ? 'Gain Amount (User Calculated)' : 'Gross Salary Income'} value={income} onChange={setIncome} min={0} max={10000000} step={25000} prefix="Rs " dark={dark} />
              {['tds', 'capital-gains'].includes(calcId) ? (
                <SliderInput label="User-Entered Estimate Rate" value={tdsRate} onChange={setTdsRate} min={1} max={35} step={0.5} suffix="%" dark={dark} />
              ) : (
                <SliderInput label="Old Regime Deductions" value={dedOld} onChange={setDedOld} min={0} max={1500000} step={10000} prefix="₹" dark={dark} />
              )}
            </>
          )}
          {calcId === 'gst' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                {['exclusive', 'inclusive'].map((m) => (
                  <button key={m} onClick={() => setGstMode(m)} className={`py-2 rounded-lg text-xs font-black uppercase border-[1.5px] ${gstMode === m ? 'bg-[#2563EB] text-white border-[#141413]' : surface}`}>{m}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[['intra', 'Intra-state'], ['inter', 'Inter-state']].map(([type, label]) => <button key={type} onClick={() => setGstSupplyType(type)} className={`py-2 rounded-lg text-xs font-black border-[1.5px] ${gstSupplyType === type ? 'bg-[#2563EB] text-white border-[#141413]' : surface}`}>{label}</button>)}
              </div>
              <SliderInput label="Amount" value={gstAmt} onChange={setGstAmt} min={100} max={5000000} step={100} prefix="₹" dark={dark} />
              <SliderInput label="Discount Before GST" value={gstDiscountPct} onChange={setGstDiscountPct} min={0} max={100} step={0.5} suffix="%" dark={dark} />
              <div className="flex gap-2">
                {[0, 5, 18, 40].map((r) => (
                  <button key={r} onClick={() => setGstRate(r)} className={`flex-1 py-2 rounded-lg text-xs font-black border-[1.5px] ${gstRate === r ? 'bg-[#D94E28] text-white border-[#141413]' : surface}`}>{r}%</button>
                ))}
              </div>
              <p className="text-[11px] opacity-70">Rate presets are examples. Confirm the current HSN/SAC rate for the item or service.</p>
            </>
          )}
          {calcId === 'hra' && (
            <>
              <SliderInput label="Basic Annual" value={hraBasic} onChange={setHraBasic} min={100000} max={5000000} step={10000} prefix="₹" dark={dark} />
              <SliderInput label="HRA Received" value={hraRec} onChange={setHraRec} min={0} max={2000000} step={5000} prefix="₹" dark={dark} />
              <SliderInput label="Rent Paid" value={rentPaid} onChange={setRentPaid} min={0} max={2000000} step={5000} prefix="₹" dark={dark} />
              <label className="flex items-center gap-2 text-xs font-bold cursor-pointer"><input type="checkbox" checked={isMetro} onChange={(e) => setIsMetro(e.target.checked)} className="accent-[#D94E28] w-4 h-4" /> Mumbai, Kolkata, Delhi or Chennai (50%)</label>
            </>
          )}
          {['salary', 'salary-breakup', 'salary-hike', 'bonus', 'freelance', 'hourly-salary'].includes(calcId) && (
            <SliderInput label={calcId === 'freelance' ? 'Annual Gross Billings' : calcId === 'bonus' ? 'Annual Base Salary' : 'Annual CTC / Salary'} value={ctc} onChange={setCtc} min={0} max={50000000} step={25000} prefix="₹" dark={dark} />
          )}
          {calcId === 'salary-hike' && <>
            <div className="grid grid-cols-2 gap-2">{[['percentage', 'Percentage'], ['fixed', 'Fixed amount']].map(([mode, label]) => <button key={mode} onClick={() => setHikeMode(mode)} className={`py-2 rounded-lg text-xs font-black border-[1.5px] ${hikeMode === mode ? 'bg-[#D94E28] text-white border-[#141413]' : surface}`}>{label}</button>)}</div>
            {hikeMode === 'percentage' ? <SliderInput label="Increment %" value={hikePct} onChange={setHikePct} min={0} max={100} step={0.5} suffix="%" dark={dark} /> : <SliderInput label="Fixed Annual Increase" value={fixedHike} onChange={setFixedHike} min={0} max={10000000} step={10000} prefix="₹" dark={dark} />}
          </>}
          {calcId === 'bonus' && <>
            <div className="grid grid-cols-2 gap-2">{[['percentage', 'Percent'], ['fixed', 'Fixed amount']].map(([mode, label]) => <button key={mode} onClick={() => setBonusMode(mode)} className={`py-2 rounded-lg text-xs font-black border-[1.5px] ${bonusMode === mode ? 'bg-[#D94E28] text-white border-[#141413]' : surface}`}>{label}</button>)}</div>
            <SliderInput label={bonusMode === 'percentage' ? 'Bonus %' : 'Fixed Gross Bonus'} value={bonusValue} onChange={setBonusValue} min={0} max={bonusMode === 'percentage' ? 100 : 10000000} step={bonusMode === 'percentage' ? 0.5 : 10000} suffix={bonusMode === 'percentage' ? '%' : ''} prefix={bonusMode === 'fixed' ? '₹' : ''} dark={dark} />
          </>}
          {calcId === 'freelance' && <SliderInput label="Annual Business Expenses" value={freelanceExpenses} onChange={setFreelanceExpenses} min={0} max={50000000} step={10000} prefix="₹" dark={dark} />}
          {calcId === 'hourly-salary' && <>
            <SliderInput label="Hours per Week" value={hoursPerWeek} onChange={setHoursPerWeek} min={1} max={100} step={0.5} dark={dark} />
            <SliderInput label="Work Weeks per Year" value={workWeeks} onChange={setWorkWeeks} min={1} max={52} step={1} dark={dark} />
          </>}
          {['gratuity', 'leave-encashment', 'overtime'].includes(calcId) && (
            <>
              <SliderInput label="Monthly Wage Basis" value={basicDA} onChange={setBasicDA} min={0} max={1000000} step={1000} prefix="₹" dark={dark} />
              {calcId !== 'gratuity' && <SliderInput label={calcId === 'overtime' ? 'Overtime Hours' : 'Unused Leave Days'} value={serviceYrs} onChange={setServiceYrs} min={0} max={100} step={calcId === 'overtime' ? 0.25 : 1} dark={dark} />}
              {calcId === 'gratuity' && <SliderInput label="Years of Service" value={serviceYrs} onChange={setServiceYrs} min={1} max={50} dark={dark} />}
              {calcId === 'gratuity' && <select aria-label="Employment type" value={gratuityType} onChange={(e) => setGratuityType(e.target.value)} className={`w-full p-2.5 rounded-lg border-[1.5px] text-sm font-bold ${surface}`}><option value="regular">Regular employee (5-year assumption)</option><option value="fixed-term">Fixed-term employee (1-year assumption)</option></select>}
              {calcId === 'overtime' && <SliderInput label="Overtime Multiplier" value={overtimeMultiplier} onChange={setOvertimeMultiplier} min={1} max={3} step={0.25} suffix="×" dark={dark} />}
            </>
          )}
          {calcId === 'inflation' && <SliderInput label="Inflation Rate" value={inflation} onChange={setInflation} min={0} max={15} step={0.5} suffix="%" dark={dark} />}
          {calcId === 'inflation' && <div className="grid grid-cols-2 gap-2">{[['forward', 'Future Cost'], ['reverse', 'Today’s Value']].map(([mode, label]) => <button key={mode} onClick={() => setInflationMode(mode)} className={`py-2 rounded-lg text-xs font-black border-[1.5px] ${inflationMode === mode ? 'bg-[#D94E28] text-white border-[#141413]' : surface}`}>{label}</button>)}</div>}
          {calcId === 'emergency-fund' && (
            <>
              <SliderInput label="Monthly Essential Expenses" value={monthlyExp} onChange={setMonthlyExp} min={0} max={1000000} step={1000} prefix="₹" dark={dark} />
              <SliderInput label="Target Coverage Months" value={emergencyCoverageMonths} onChange={setEmergencyCoverageMonths} min={1} max={24} dark={dark} />
              <SliderInput label="Existing Emergency Savings" value={existing} onChange={setExisting} min={0} max={20000000} step={10000} prefix="₹" dark={dark} />
              <SliderInput label="Months to Build Fund" value={emergencyBuildMonths} onChange={setEmergencyBuildMonths} min={1} max={120} dark={dark} />
            </>
          )}
          {calcId === 'net-worth' && <>
            <SliderInput label="Cash and Deposits" value={netCash} onChange={setNetCash} min={0} max={50000000} step={10000} prefix="₹" dark={dark} />
            <SliderInput label="Investments" value={netInvestments} onChange={setNetInvestments} min={0} max={50000000} step={10000} prefix="₹" dark={dark} />
            <SliderInput label="Property and Other Real Estate" value={netProperty} onChange={setNetProperty} min={0} max={100000000} step={50000} prefix="₹" dark={dark} />
            <SliderInput label="Other Assets" value={netOtherAssets} onChange={setNetOtherAssets} min={0} max={50000000} step={10000} prefix="₹" dark={dark} />
            <SliderInput label="Mortgage and Loans" value={netMortgage} onChange={setNetMortgage} min={0} max={50000000} step={10000} prefix="₹" dark={dark} />
            <SliderInput label="Credit Card Debt" value={netCardDebt} onChange={setNetCardDebt} min={0} max={50000000} step={1000} prefix="₹" dark={dark} />
            <SliderInput label="Other Liabilities" value={netOtherDebt} onChange={setNetOtherDebt} min={0} max={50000000} step={10000} prefix="₹" dark={dark} />
          </>}
          {calcId === 'working-capital' && (
            <>
              <SliderInput label="Current Assets" value={assets} onChange={setAssets} min={0} max={50000000} step={50000} prefix="₹" dark={dark} />
              <SliderInput label="Current Liabilities" value={liabilities} onChange={setLiabilities} min={0} max={30000000} step={50000} prefix="₹" dark={dark} />
            </>
          )}
          {['rental-yield', 'rent-vs-buy', 'stamp-duty', 'down-payment'].includes(calcId) && (
            <SliderInput label="Property Value" value={propVal} onChange={setPropVal} min={0} max={50000000} step={100000} prefix="₹" dark={dark} />
          )}
          {['rental-yield', 'rent-vs-buy'].includes(calcId) && (
            <SliderInput label="Monthly Rent" value={mRent} onChange={setMRent} min={0} max={250000} step={1000} prefix="₹" dark={dark} />
          )}
          {calcId === 'rental-yield' && <><SliderInput label="Monthly operating expenses entered" value={rentalExpenses} onChange={setRentalExpenses} min={0} max={100000} step={500} prefix="₹" dark={dark} /><SliderInput label="Occupancy percentage" value={rentalOccupancy} onChange={setRentalOccupancy} min={0} max={100} step={1} suffix="%" dark={dark} /></>}
          {calcId === 'stamp-duty' && <div className="space-y-3"><label className="block text-xs font-bold text-stone-500">Jurisdiction (context only; does not select a statutory rate)</label><select aria-label="Jurisdiction context" value={stateName} onChange={(e) => setStateName(e.target.value)} className={`w-full p-2.5 rounded-lg border-[1.5px] text-sm font-bold ${surface}`}>{PROPERTY_JURISDICTIONS.map((s) => <option key={s} value={s}>{s}</option>)}</select><p className="text-xs text-stone-500">Enter current rates confirmed for the property, buyer and local authority. Results are illustrative estimates.</p><SliderInput label="Stamp duty rate entered" value={stampRate} onChange={setStampRate} min={0} max={15} step={0.1} suffix="%" dark={dark} /><SliderInput label="Registration rate entered" value={registrationRate} onChange={setRegistrationRate} min={0} max={5} step={0.1} suffix="%" dark={dark} /><SliderInput label="Registration cap entered" value={registrationCap} onChange={setRegistrationCap} min={0} max={200000} step={1000} prefix="₹" dark={dark} /></div>}
          {calcId === 'down-payment' && <><SliderInput label="Down payment percentage" value={downPercent} onChange={setDownPercent} min={0} max={100} step={1} suffix="%" dark={dark} /><SliderInput label="Acquisition cost estimate percentage" value={acquisitionPercent} onChange={setAcquisitionPercent} min={0} max={30} step={0.1} suffix="%" dark={dark} /><SliderInput label="Existing savings" value={propertySavings} onChange={setPropertySavings} min={0} max={50000000} step={25000} prefix="₹" dark={dark} /><SliderInput label="Months until purchase" value={purchaseMonths} onChange={setPurchaseMonths} min={1} max={120} step={1} dark={dark} /></>}
          {calcId === 'rent-vs-buy' && <div className="space-y-1"><SliderInput label="Down payment percentage" value={downPercent} onChange={setDownPercent} min={0} max={100} step={1} suffix="%" dark={dark} /><SliderInput label="Mortgage rate" value={mortgageRate} onChange={setMortgageRate} min={0} max={30} step={0.1} suffix="% p.a." dark={dark} /><SliderInput label="Loan tenure" value={loanYears} onChange={setLoanYears} min={1} max={50} step={1} suffix="years" dark={dark} /><SliderInput label="Holding period" value={holdingYears} onChange={setHoldingYears} min={1} max={50} step={1} suffix="years" dark={dark} /><SliderInput label="Property appreciation assumption" value={appreciationRate} onChange={setAppreciationRate} min={-10} max={20} step={0.1} suffix="% p.a." dark={dark} /><SliderInput label="Rent escalation assumption" value={rentEscalation} onChange={setRentEscalation} min={-10} max={20} step={0.1} suffix="% p.a." dark={dark} /><SliderInput label="Annual maintenance estimate" value={maintenanceRate} onChange={setMaintenanceRate} min={0} max={10} step={0.1} suffix="% of value" dark={dark} /><SliderInput label="Purchase transaction cost estimate" value={transactionRate} onChange={setTransactionRate} min={0} max={30} step={0.1} suffix="%" dark={dark} /><SliderInput label="Renter investment return assumption" value={investmentReturn} onChange={setInvestmentReturn} min={-10} max={30} step={0.1} suffix="% p.a." dark={dark} /></div>}
          {calcId === 'profit-loss' && (
            <>
              <SliderInput label="Revenue" value={rev} onChange={setRev} min={0} max={50000000} step={50000} prefix="₹" dark={dark} />
              <SliderInput label="COGS" value={cogs} onChange={setCogs} min={0} max={40000000} step={25000} prefix="₹" dark={dark} />
              <SliderInput label="Operating Expenses" value={opEx} onChange={setOpEx} min={0} max={20000000} step={25000} prefix="₹" dark={dark} />
            </>
          )}
          {calcId === 'break-even' && (
            <>
              <SliderInput label="Fixed Costs" value={fixedCost} onChange={setFixedCost} min={0} max={10000000} step={10000} prefix="₹" dark={dark} />
              <SliderInput label="Selling Price/Unit" value={sellPrice} onChange={setSellPrice} min={0} max={100000} step={10} prefix="₹" dark={dark} />
              <SliderInput label="Variable Cost/Unit" value={varCost} onChange={setVarCost} min={0} max={90000} step={10} prefix="₹" dark={dark} />
            </>
          )}
          {calcId === 'currency' && (
            <div className="space-y-3">
              <SliderInput label="Amount" value={cAmt} onChange={setCAmt} min={0} max={100000} step={10} dark={dark} />
              <div className="grid grid-cols-2 gap-2">
                <select aria-label="Source currency" value={cFrom} onChange={(e) => setCFrom(e.target.value)} className={`p-2 rounded-lg border-[1.5px] text-xs font-bold ${surface}`}>
                  {CURRENCY_CODES.map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
                <select aria-label="Target currency" value={cTo} onChange={(e) => setCTo(e.target.value)} className={`p-2 rounded-lg border-[1.5px] text-xs font-bold ${surface}`}>
                  {CURRENCY_CODES.map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </div>
              <label className="block text-xs text-stone-500">Manual illustrative rate: target currency units for 1 source unit. No live or cached rate source is connected; verify the rate and account for provider fees/spreads.</label>
              <input aria-label="Manual exchange rate" type="number" min="0" step="any" placeholder="Required for different currencies" value={manualRate} onChange={(e) => setManualRate(e.target.value)} className={`w-full p-2 rounded-lg border-[1.5px] text-xs ${surface}`} />
            </div>
          )}
          {calcId === 'brokerage' && (
            <><SliderInput label="Buy Price" value={buyP} onChange={setBuyP} min={0} max={50000} step={1} prefix="₹" dark={dark} /><SliderInput label="Sell Price" value={sellP} onChange={setSellP} min={0} max={50000} step={1} prefix="₹" dark={dark} /><SliderInput label="Quantity" value={qty} onChange={setQty} min={0} max={10000} step={1} dark={dark} /><SliderInput label="Brokerage percentage per side entered" value={brokeragePercent} onChange={setBrokeragePercent} min={0} max={5} step={0.01} suffix="%" dark={dark} /><SliderInput label="Additional cost estimate entered" value={additionalCostPercent} onChange={setAdditionalCostPercent} min={0} max={5} step={0.01} suffix="%" dark={dark} /><p className="text-xs text-stone-500">Rates are user-entered estimates, not statutory charges. Confirm fees and taxes with your broker.</p></>
          )}
          {calcId === 'stock-avg' && (
            <div className="space-y-2">
              {orders.map((o, i) => (
                <div key={i} className="grid grid-cols-12 gap-2">
                  <input type="number" min="0" step="any" aria-label={`Order ${i + 1} quantity`} value={o.q} onChange={(e) => setOrders(orders.map((item, idx) => idx === i ? { ...item, q: e.target.value } : item))} className={`col-span-5 p-2 rounded-lg border text-xs ${surface}`} placeholder="Qty" />
                  <input type="number" min="0" step="any" aria-label={`Order ${i + 1} price`} value={o.p} onChange={(e) => setOrders(orders.map((item, idx) => idx === i ? { ...item, p: e.target.value } : item))} className={`col-span-5 p-2 rounded-lg border text-xs ${surface}`} placeholder="Price" />
                  <button aria-label={`Remove order ${i + 1}`} onClick={() => orders.length > 1 && setOrders(orders.filter((_, idx) => idx !== i))} className="col-span-2 text-[#D94E28] flex justify-center items-center"><Trash2 size={14} /></button>
                </div>
              ))}
              <button onClick={() => setOrders([...orders, { q: 10, p: 1000 }])} className="w-full py-2 rounded-lg border-[1.5px] border-dashed border-[#2563EB] text-[#2563EB] text-xs font-bold">+ Add Tranche</button>
            </div>
          )}

          <div className={`rounded-xl border-[1.5px] p-3 text-xs ${dark ? 'bg-[#121110] border-[#F4EFE6]/15' : 'bg-[#F5F2EB] border-[#141413]/15'}`}>
            <span className="font-black text-[#D94E28]">FORMULA: </span>
            <span className="opacity-80">{meta.formula}</span>
          </div>
        </div>

        {/* Right KPIs & Charts */}
        <div className="lg:col-span-7 space-y-6">
          <div className={`rounded-2xl border-[1.5px] p-6 space-y-5 ${surface}`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <KpiBox label={data.primary.label} value={data.primary.val} sub={data.primary.sub} tone="accent" dark={dark} />
              <div className="grid grid-cols-1 gap-3">
                {data.kpis.slice(0, 2).map((k, i) => <KpiBox key={i} label={k.label} value={k.val} sub={k.sub} tone={i === 0 ? 'cobalt' : 'default'} dark={dark} />)}
              </div>
            </div>
            {data.kpis[2] && <KpiBox label={data.kpis[2].label} value={data.kpis[2].val} sub={data.kpis[2].sub} dark={dark} />}
            {data.note && <p className="rounded-lg border border-current/10 p-3 text-xs leading-5 opacity-70">{data.note}</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.pie && data.pie.some((d) => d.value > 0) && (
                <div className={`rounded-xl border-[1.5px] p-4 ${dark ? 'bg-[#121110] border-[#F4EFE6]/15' : 'bg-[#F5F2EB] border-[#141413]/15'}`}>
                  <div className="text-[11px] font-black uppercase tracking-wider opacity-65 mb-2">Composition</div>
                  <div className="h-52">
                    <Suspense fallback={<div role="status">Loading chart…</div>}><FinancialChart kind="pie" data={data.pie} ink={ink} /></Suspense>
                  </div>
                </div>
              )}

              {data.series && (
                <div className={`rounded-xl border-[1.5px] p-4 ${dark ? 'bg-[#121110] border-[#F4EFE6]/15' : 'bg-[#F5F2EB] border-[#141413]/15'}`}>
                  <div className="text-[11px] font-black uppercase tracking-wider opacity-65 mb-2">Trajectory</div>
                  <div className="h-52">
                    <Suspense fallback={<div role="status">Loading chart…</div>}><FinancialChart kind="series" data={data.series} ink={ink} chartType={data.chart} /></Suspense>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Table */}
      {data.headers && data.rows && (
        <div className={`rounded-2xl border-[1.5px] overflow-hidden ${surface}`}>
          <div className="p-4 border-b border-current/15 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-black text-xs uppercase tracking-widest">Schedule Ledger</h3>
            <div className="flex items-center gap-2">
              {isLoanEMI && (
                <div className="flex rounded-lg border-[1.5px] border-current/20 overflow-hidden text-xs font-bold">
                  {['yearly', 'monthly'].map((v) => (
                    <button key={v} onClick={() => setSchedTab(v)} className={`px-3 py-1 capitalize ${schedTab === v ? 'bg-[#141413] text-white dark:bg-[#D94E28]' : ''}`}>{v}</button>
                  ))}
                </div>
              )}
              <button onClick={() => { downloadCSV(`FINWise-${meta.id}.csv`, data.headers, data.rows, `FINWise — ${meta.name}`, data.summary, data.raw); notify('CSV exported.'); }} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#65A30D] text-white text-xs font-bold">
                <Download size={13} /> CSV
              </button>
            </div>
          </div>
          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-sm text-left tabular-nums">
              <thead className={`text-[11px] uppercase sticky top-0 ${dark ? 'bg-[#121110]' : 'bg-[#F5F2EB]'}`}>
                <tr>{data.headers.map((h, i) => <th key={i} className="px-4 py-3 font-black">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-current/10">
                {data.rows.map((r, ri) => (
                  <tr key={ri} className="hover:bg-[#D94E28]/5">
                    {r.map((cell, ci) => <td key={ci} className="px-4 py-2.5 whitespace-nowrap font-medium">{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Related & FAQs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`rounded-2xl border-[1.5px] p-5 space-y-3 ${surface}`}>
          <h3 className="font-black text-xs uppercase tracking-widest">Related Calculators</h3>
          {related.map((r) => (
            <button key={r.id} onClick={() => onOpenCalc(r.id)} className={`w-full flex items-center justify-between p-3 rounded-xl border text-left hover:border-[#D94E28] ${dark ? 'bg-[#121110] border-[#F4EFE6]/15' : 'bg-[#F5F2EB] border-[#141413]/15'}`}>
              <span className="font-bold text-sm">{r.name}</span>
              <ArrowUpRight size={15} className="text-[#D94E28]" />
            </button>
          ))}
        </div>
        <div className={`rounded-2xl border-[1.5px] p-5 space-y-2 ${surface}`}>
          <h3 className="font-black text-xs uppercase tracking-widest">Quick Notes</h3>
          {[
            { q: 'Are these results legally binding?', a: 'No. All figures are educational estimates based on your inputs and statutory assumptions.' },
            { q: 'Is my data uploaded anywhere?', a: 'No. All calculations and History/Favorites stay in your browser LocalStorage.' },
          ].map((f, i) => (
            <div key={i} className={`rounded-xl border p-3 ${dark ? 'bg-[#121110] border-[#F4EFE6]/15' : 'bg-[#F5F2EB] border-[#141413]/15'}`}>
              <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="w-full flex items-center justify-between text-xs font-black text-left">
                <span>{f.q}</span>
                <ChevronDown size={14} className={`transition ${openFaq === i ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === i && <p className="text-xs opacity-75 mt-2">{f.a}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. COMPARISON STUDIO
 * ============================================================================ */

const ComparisonStudio = ({ dark }) => {
  const [mode, setMode] = useState('loans');
  const [loans, setLoans] = useState([
    { name: 'Bank A', amt: 3000000, rate: 8.5, yrs: 20, fee: 10000 },
    { name: 'Bank B', amt: 3000000, rate: 9.0, yrs: 15, fee: 5000 },
    { name: 'Bank C', amt: 3000000, rate: 8.75, yrs: 20, fee: 0 },
  ]);
  const [sipM, setSipM] = useState(15000);
  const [invRate, setInvRate] = useState(12);
  const [invYrs, setInvYrs] = useState(15);

  const surface = dark ? 'bg-[#1D1B19] border-[#F4EFE6]/18' : 'bg-[#FFFDF9] border-[#141413]/18';
  const ink = dark ? '#F4EFE6' : '#141413';

  const loanRes = loans.map((l) => ({ ...l, ...calcEMI(l.amt, l.rate, l.yrs * 12, l.fee) }));
  const bestCost = Math.min(...loanRes.map((l) => l.totalCost));
  const sipRes = calcSIP(sipM, invRate, invYrs, 0);
  const lumpRes = calcLumpsum(sipM * 12 * invYrs, invRate, invYrs, 1);

  return (
    <div className="space-y-6">
      <div className={`rounded-2xl border-[1.5px] p-6 shadow-[4px_4px_0px_#141413] flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${surface}`}>
        <div>
          <h1 className="text-2xl sm:text-3xl font-black" style={{ fontFamily: 'Georgia, Cambria, serif' }}>Comparison Studio</h1>
          <p className="text-sm opacity-75">Side-by-side loan offers, SIP vs Lumpsum & scenario deltas.</p>
        </div>
        <div className="flex gap-2">
          {[{ id: 'loans', label: '3-Offer Loans' }, { id: 'inv', label: 'SIP vs Lumpsum' }].map((t) => (
            <button key={t.id} onClick={() => setMode(t.id)} className={`px-4 py-2 rounded-lg border-[1.5px] text-xs font-black ${mode === t.id ? 'bg-[#2563EB] text-white border-[#141413]' : surface}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'loans' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {loans.map((l, idx) => {
              const r = loanRes[idx];
              const isBest = r.totalCost === bestCost;
              return (
                <div key={idx} className={`rounded-2xl border-[1.5px] p-5 space-y-3 relative ${surface} ${isBest ? 'ring-2 ring-[#65A30D]' : ''}`}>
                  {isBest && <span className="absolute -top-3 right-3 px-2.5 py-0.5 rounded bg-[#65A30D] text-white text-[10px] font-black uppercase">Lowest Cost</span>}
                  <input value={l.name} onChange={(e) => { const c = [...loans]; c[idx].name = e.target.value; setLoans(c); }} className="font-black text-base bg-transparent border-b border-dashed border-[#D94E28] w-full pb-1 outline-none" />
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><label className="opacity-65">Principal</label><input type="number" value={l.amt} onChange={(e) => { const c = [...loans]; c[idx].amt = safeNum(e.target.value); setLoans(c); }} className={`w-full mt-1 p-2 rounded border tabular-nums ${surface}`} /></div>
                    <div><label className="opacity-65">Rate %</label><input type="number" step="0.1" value={l.rate} onChange={(e) => { const c = [...loans]; c[idx].rate = safeNum(e.target.value); setLoans(c); }} className={`w-full mt-1 p-2 rounded border tabular-nums ${surface}`} /></div>
                    <div><label className="opacity-65">Years</label><input type="number" value={l.yrs} onChange={(e) => { const c = [...loans]; c[idx].yrs = safeNum(e.target.value); setLoans(c); }} className={`w-full mt-1 p-2 rounded border tabular-nums ${surface}`} /></div>
                    <div><label className="opacity-65">Fee</label><input type="number" value={l.fee} onChange={(e) => { const c = [...loans]; c[idx].fee = safeNum(e.target.value); setLoans(c); }} className={`w-full mt-1 p-2 rounded border tabular-nums ${surface}`} /></div>
                  </div>
                  <div className="pt-3 border-t border-current/15 text-sm space-y-1 tabular-nums">
                    <div className="flex justify-between"><span className="opacity-70">EMI</span><span className="font-black">{formatINR(r.emi)}</span></div>
                    <div className="flex justify-between"><span className="opacity-70">Interest</span><span className="font-bold">{formatCompactINR(r.totalInterest)}</span></div>
                    <div className="flex justify-between"><span className="opacity-70">Total Cost</span><span className="font-black text-[#D94E28]">{formatCompactINR(r.totalCost)}</span></div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className={`rounded-2xl border-[1.5px] p-6 ${surface}`}>
            <h3 className="font-black text-xs uppercase tracking-widest mb-4">Principal vs Interest</h3>
            <div className="h-64">
              <Suspense fallback={<div role="status">Loading chart…</div>}><FinancialChart kind="loan-compare" data={loanRes} ink={ink} /></Suspense>
            </div>
          </div>
        </>
      ) : (
        <div className={`rounded-2xl border-[1.5px] p-6 space-y-6 ${surface}`}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SliderInput label="Monthly SIP" value={sipM} onChange={setSipM} min={1000} max={100000} step={1000} prefix="₹" dark={dark} />
            <SliderInput label="Return %" value={invRate} onChange={setInvRate} min={4} max={24} step={0.5} suffix="%" dark={dark} />
            <SliderInput label="Years" value={invYrs} onChange={setInvYrs} min={3} max={30} suffix=" yrs" dark={dark} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <KpiBox label="SIP Corpus" value={formatCompactINR(sipRes.maturityValue)} sub={`Invested: ${formatCompactINR(sipRes.totalInvested)}`} tone="cobalt" dark={dark} />
            <KpiBox label="Day-1 Lumpsum Eq." value={formatCompactINR(lumpRes.maturityValue)} sub={`Invested: ${formatCompactINR(lumpRes.totalInvested)}`} tone="accent" dark={dark} />
          </div>
          <div className="h-64">
            <Suspense fallback={<div role="status">Loading chart…</div>}><FinancialChart kind="investment-compare" data={sipRes.yearly.map((y, i) => ({ year: `Y${y.year}`, SIP: Math.round(y.value), Lumpsum: Math.round(lumpRes.yearly[i]?.value || 0) }))} ink={ink} /></Suspense>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 7. MAIN APPLICATION (SWISS TERRACOTTA-COBALT RAIL + WORKSPACE)
 * ============================================================================ */

export default function App() {
  const [dark, setDark] = useState(false);
  const currentPath = getAppPath();
  const initialGuideSlug = currentPath.startsWith('/guides/') ? decodeURIComponent(currentPath.split('/').filter(Boolean).at(-1)) : null;
  const pageForPath = { '/': 'home', '/about': 'about', '/contact': 'contact', '/privacy': 'privacy', '/terms': 'terms', '/guides': 'guides', '/calculators': 'calculators', '/compare': 'compare', '/dashboard': 'dashboard', '/history': 'history', '/favorites': 'favorites' };
  const calculatorMatch = currentPath.match(/^\/calculator\/([^/]+)\/?$/);
  const [page, setPage] = useState(initialGuideSlug ? 'guide' : calculatorMatch ? 'calculator' : pageForPath[currentPath] || 'home'); // home | calculators | calculator | compare | dashboard | history | favorites | guides | guide | about | contact | privacy | terms
  const [activeGuideSlug, setActiveGuideSlug] = useState(initialGuideSlug);
  const [guideBookmarks, setGuideBookmarks] = useState(() => loadStoredJSON('finwise_guide_bookmarks', 'emiwise_guide_bookmarks', []));
  const [activeCalcId, setActiveCalcId] = useState(calculatorMatch ? decodeURIComponent(calculatorMatch[1]) : 'emi');
  const [initialInputs, setInitialInputs] = useState(null);
  const [catFilter, setCatFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState(['EMI', 'SIP', 'Income Tax']);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Hero 4-mode live sandbox
  const [heroTab, setHeroTab] = useState('emi');
  const [heroPrincipal, setHeroPrincipal] = useState(3000000);
  const [heroRate, setHeroRate] = useState(8.5);
  const [heroYears, setHeroYears] = useState(20);
  const [heroSip, setHeroSip] = useState(15000);
  const [heroIncome, setHeroIncome] = useState(1600000);
  const [heroRent, setHeroRent] = useState(30000);

  const heroEMI = useMemo(() => calcEMI(heroPrincipal, heroRate, heroYears * 12), [heroPrincipal, heroRate, heroYears]);
  const heroSIP = useMemo(() => calcSIP(heroSip, 12, heroYears, 8), [heroSip, heroYears]);
  const heroTax = useMemo(() => calcIncomeTax(heroIncome, 250000, '2025-26'), [heroIncome]);
  const heroBuy = useMemo(() => heroPrincipal * Math.pow(1.06, 20), [heroPrincipal]);

  const [favorites, setFavorites] = useState(() => {
    return loadStoredJSON('finwise_favorites', 'emiwise_swiss_favs', ['emi', 'sip', 'income-tax']);
  });
  const [history, setHistory] = useState(() => {
    return loadStoredJSON('finwise_history', 'emiwise_swiss_hist', []);
  });
  const [editingId, setEditingId] = useState(null);
  const [editingLabel, setEditingLabel] = useState('');

  const searchRef = useRef(null);
  useEffect(() => { localStorage.setItem('finwise_favorites', JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem('finwise_history', JSON.stringify(history)); }, [history]);
  useEffect(() => { localStorage.setItem('finwise_guide_bookmarks', JSON.stringify(guideBookmarks)); }, [guideBookmarks]);
  useEffect(() => {
    const titles = { about: 'About FINWise', contact: 'Contact FINWise', privacy: 'Privacy Policy | FINWise', terms: 'Terms & Disclaimer | FINWise' };
    const descriptions = { about: 'Learn about FINWise, our financial education mission, tools, principles, and approach to transparent calculations.', contact: 'Contact FINWise with questions, technical reports, corrections, and suggestions.', privacy: 'Read how FINWise handles calculator inputs, local browser storage, and other information.', terms: 'Review the terms, financial disclaimers, and assumptions for using FINWise.' };
    if (titles[page]) {
      document.title = titles[page];
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
      meta.content = descriptions[page];
    } else if (page === 'guides') document.title = 'Financial Guides | FINWise';
    else if (page === 'guide') document.title = 'Financial Guide | FINWise';
    else document.title = 'FINWise';
  }, [page]);
  useEffect(() => {
    const handlePopState = () => {
      const path = getAppPath();
      const match = path.match(/^\/guides\/([^/]+)\/?$/);
      const calcMatch = path.match(/^\/calculator\/([^/]+)\/?$/);
      if (match) { setActiveGuideSlug(decodeURIComponent(match[1])); setPage('guide'); }
      else if (calcMatch) { setActiveGuideSlug(null); setActiveCalcId(decodeURIComponent(calcMatch[1])); setPage('calculator'); }
      else { setActiveGuideSlug(null); setPage(pageForPath[path] || 'home'); }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const navigatePage = (target) => {
    const path = target === 'home' ? '/' : `/${target}`;
    window.history.pushState({ FINWisePage: target }, '', withAppBase(path));
    setActiveGuideSlug(null);
    setPage(target);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCalc = (id, inputs = null) => {
    if (id === 'compare') { navigatePage('compare'); return; }
    setActiveCalcId(id);
    setInitialInputs(inputs);
    window.history.pushState({ FINWiseCalculator: id }, '', withAppBase(`/calculator/${id}`));
    setPage('calculator');
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openGuide = (slug) => {
    window.history.pushState({ FINWiseGuide: slug }, '', withAppBase(`/guides/${slug}`));
    setActiveGuideSlug(slug);
    setPage('guide');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const backToGuides = () => {
    window.history.pushState({ FINWisePage: 'guides' }, '', withAppBase('/guides'));
    setActiveGuideSlug(null);
    setPage('guides');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const toggleGuideBookmark = (slug) => setGuideBookmarks((prev) => prev.includes(slug) ? prev.filter((x) => x !== slug) : [...prev, slug]);

  const toggleFav = (id) => {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      notify(exists ? 'Removed from favorites.' : 'Added to favorites.');
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const saveHist = (meta, inputs, summary) => {
    setHistory((prev) => [{ id: Date.now().toString(), calcId: meta.id, name: meta.name, label: meta.name, summary, time: new Date().toLocaleString('en-IN'), inputs }, ...prev].slice(0, 50));
    notify(`Saved "${meta.name}" to History.`);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CALCULATORS.filter((c) => (catFilter === 'all' || c.category === catFilter) && (!q || c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)));
  }, [catFilter, query]);

  const bg = dark ? 'bg-[#121110] text-[#F4EFE6]' : 'bg-[#F5F2EB] text-[#141413]';
  const surface = dark ? 'bg-[#1D1B19] border-[#F4EFE6]/18' : 'bg-[#FFFDF9] border-[#141413]/18';

  const navItems = [
    { id: 'home', label: 'Overview', icon: Compass },
    { id: 'calculators', label: 'Calculators', icon: Calculator },
    { id: 'compare', label: 'Compare', icon: Scale },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'history', label: 'History', icon: HistoryIcon },
    { id: 'favorites', label: 'Favorites', icon: Star },
    { id: 'guides', label: 'Guides', icon: BookOpen },
  ];

  const RailContent = () => (
    <div className="flex flex-col h-full p-4 space-y-5">
      <button onClick={() => navigatePage('home')} className="flex items-center gap-2.5 text-left">
        <EmblemIcon />
        <div>
          <div className="text-base font-black tracking-tight leading-none">
            FIN<span className="text-[#D94E28]">Wise</span>
          </div>
          <div className="text-[10px] font-bold uppercase tracking-widest opacity-60 mt-0.5">Financial Tools</div>
        </div>
      </button>

      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
        <input
          ref={searchRef}
          value={query}
          onChange={(e) => { setQuery(e.target.value); if (page !== 'calculators') setPage('calculators'); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && query.trim()) {
              setRecentSearches((prev) => [query.trim(), ...prev.filter((x) => x !== query.trim())].slice(0, 5));
            }
          }}
          placeholder="Search (⌘K / /)"
          className={`w-full pl-8 pr-3 py-2 rounded-lg border-[1.5px] text-xs font-medium outline-none focus:ring-2 focus:ring-[#D94E28]/30 ${surface}`}
        />
      </div>

      <nav className="space-y-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              onClick={() => { setPage(item.id); setDrawerOpen(false); }}
              style={{ color: active ? '#fff' : undefined }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-bold border-[1.5px] transition ${
                active
                  ? 'bg-[#D94E28] text-white border-[#141413] shadow-[2px_2px_0px_#141413]'
                  : 'border-transparent hover:border-current/20'
              }`}
            >
              <span className="flex items-center gap-2.5"><Icon size={16} /> {item.label}</span>
              {item.id === 'favorites' && <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/15">{favorites.length}</span>}
            </button>
          );
        })}
      </nav>

      <div className="pt-3 border-t border-current/15 space-y-1 text-xs font-bold">
        {['about', 'contact', 'privacy', 'terms'].map((p) => (
          <button key={p} onClick={() => navigatePage(p)} className={`block w-full text-left px-3 py-1.5 rounded capitalize ${page === p ? 'text-[#D94E28]' : 'opacity-70 hover:opacity-100'}`}>
            {p === 'terms' ? 'Terms & Disclaimer' : p}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen flex ${bg} ${dark ? 'dark' : ''} transition-colors duration-200`}>
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#141413] text-[#FFFDF9] border-[1.5px] border-[#D94E28] shadow-[4px_4px_0px_#D94E28] text-xs font-bold flex items-center gap-2">
          <Check size={15} className="text-[#65A30D]" /> {toast}
        </div>
      )}

      {/* Desktop Left Rail */}
      <aside className={`hidden lg:block w-64 shrink-0 border-r-[1.5px] sticky top-0 h-screen print:hidden ${surface}`}>
        <RailContent />
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex print:hidden">
          <div className="w-72 border-r-[1.5px] h-full overflow-y-auto" style={{ backgroundColor: dark ? '#1D1B19' : '#FFFDF9' }}>
            <RailContent />
          </div>
          <button onClick={() => setDrawerOpen(false)} className="flex-1 bg-black/50" aria-label="Close menu" />
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Top Bar */}
        <header className={`sticky top-0 z-30 border-b-[1.5px] backdrop-blur-md px-4 sm:px-6 h-14 flex items-center justify-between gap-3 print:hidden ${dark ? 'bg-[#121110]/90 border-[#F4EFE6]/18' : 'bg-[#F5F2EB]/90 border-[#141413]/18'}`}>
          <div className="flex items-center gap-3">
            <button onClick={() => setDrawerOpen(true)} className="lg:hidden p-1.5 rounded-lg border-[1.5px] border-current/20">
              <Menu size={18} />
            </button>
            <span className="text-xs font-black uppercase tracking-widest opacity-70">
              {page === 'home' ? 'Overview' : page === 'calculator' ? CALCULATORS.find((c) => c.id === activeCalcId)?.name : page === 'guide' ? 'Financial Guide' : page}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage('compare')} style={{ color: '#fff' }} className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-[1.5px] border-[#141413] ${page === 'terms' ? 'bg-[#D94E28]' : 'bg-[#2563EB]'} text-white text-xs font-bold`}>
              <Scale size={13} /> Compare
            </button>
            <button onClick={() => setDark(!dark)} aria-label="Toggle theme" className={`p-2 rounded-lg border-[1.5px] ${surface}`}>
              {dark ? <Sun size={15} className="text-[#D97706]" /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
          {/* ==================== OVERVIEW / HERO ==================== */}
          {page === 'home' && (
            <div className="space-y-12">
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-6 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md border-[1.5px] border-[#141413] bg-[#D97706] text-white text-[11px] font-black uppercase tracking-widest">
                    <Sparkles size={12} /> Calculate Smarter. Plan Better. Grow Financially.
                  </div>
                  <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.05]" style={{ fontFamily: 'Georgia, Cambria, serif' }}>
                    Take Control of Your Financial Future
                  </h1>
                  <p className="text-base opacity-80 leading-relaxed">
                    Calculate loans, plan investments, understand Indian taxes, and compare scenarios with precision math—100% locally in your browser.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button onClick={() => openCalc('emi')} style={{ color: '#fff' }} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-[1.5px] border-[#141413] bg-[#D94E28] text-white font-black text-sm shadow-[4px_4px_0px_#141413] hover:translate-x-[1px] hover:translate-y-[1px] transition">
                      Start Calculating <ArrowRight size={16} />
                    </button>
                    <button onClick={() => setPage('compare')} style={{ color: '#fff' }} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-[1.5px] border-[#141413] bg-[#2563EB] text-white font-black text-sm shadow-[4px_4px_0px_#141413]">
                      Comparison Studio
                    </button>
                  </div>
                </div>

                {/* 4-Mode Interactive Hero Sandbox */}
                <div className={`lg:col-span-6 rounded-2xl border-[1.5px] p-5 shadow-[6px_6px_0px_#141413] dark:shadow-[6px_6px_0px_#D94E28] space-y-4 ${surface}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'emi', label: 'EMI' },
                        { id: 'sip', label: 'SIP' },
                        { id: 'tax', label: 'Tax' },
                        { id: 'rentbuy', label: 'Rent vs Buy' },
                      ].map((t) => (
                        <button key={t.id} onClick={() => setHeroTab(t.id)} style={{ color: heroTab === t.id ? '#fff' : undefined }} className={`px-3 py-1 rounded-md text-xs font-black border-[1.5px] ${heroTab === t.id ? 'bg-[#141413] text-white border-[#141413] dark:bg-[#D94E28]' : 'border-current/20'}`}>
                          {t.label}
                        </button>
                      ))}
                    </div>
                    <button onClick={() => openCalc(heroTab === 'tax' ? 'income-tax' : heroTab === 'rentbuy' ? 'rent-vs-buy' : heroTab)} className="text-xs font-black text-[#D94E28] flex items-center gap-0.5">
                      Expand <ArrowUpRight size={14} />
                    </button>
                  </div>

                  {heroTab === 'emi' && (
                    <div className="space-y-3">
                      <SliderInput label="Loan Amount" value={heroPrincipal} onChange={setHeroPrincipal} min={200000} max={15000000} step={100000} prefix="₹" dark={dark} />
                      <SliderInput label="Rate (%)" value={heroRate} onChange={setHeroRate} min={6} max={18} step={0.1} suffix="%" dark={dark} />
                      <SliderInput label="Years" value={heroYears} onChange={setHeroYears} min={1} max={30} suffix=" yrs" dark={dark} />
                      <KpiBox label="Monthly EMI" value={formatINR(heroEMI.emi)} sub={`Total interest: ${formatCompactINR(heroEMI.totalInterest)}`} tone="accent" dark={dark} />
                    </div>
                  )}
                  {heroTab === 'sip' && (
                    <div className="space-y-3">
                      <SliderInput label="Monthly SIP" value={heroSip} onChange={setHeroSip} min={1000} max={150000} step={1000} prefix="₹" dark={dark} />
                      <SliderInput label="Years" value={heroYears} onChange={setHeroYears} min={1} max={35} suffix=" yrs" dark={dark} />
                      <KpiBox label="Step-Up SIP Corpus (8%)" value={formatCompactINR(heroSIP.maturityValue)} sub={`Invested: ${formatCompactINR(heroSIP.totalInvested)}`} tone="cobalt" dark={dark} />
                    </div>
                  )}
                  {heroTab === 'tax' && (
                    <div className="space-y-3">
                      <SliderInput label="Annual Income" value={heroIncome} onChange={setHeroIncome} min={300000} max={10000000} step={50000} prefix="₹" dark={dark} />
                      <KpiBox label={`Recommended: ${heroTax.recommended}`} value={formatINR(Math.min(heroTax.newTotal, heroTax.oldTotal))} sub={`Saves ${formatINR(heroTax.savings)} (FY 2025-26)`} tone="accent" dark={dark} />
                    </div>
                  )}
                  {heroTab === 'rentbuy' && (
                    <div className="space-y-3">
                      <SliderInput label="Property Value" value={heroPrincipal} onChange={setHeroPrincipal} min={1500000} max={30000000} step={250000} prefix="₹" dark={dark} />
                      <SliderInput label="Monthly Rent" value={heroRent} onChange={setHeroRent} min={5000} max={200000} step={2000} prefix="₹" dark={dark} />
                      <KpiBox label="20-Yr Est. Property Value" value={formatCompactINR(heroBuy)} sub={`Annual rent outflow: ${formatCompactINR(heroRent * 12)}`} tone="cobalt" dark={dark} />
                    </div>
                  )}
                </div>
              </section>

              {/* 10 Category Bento Strip */}
              <section className="space-y-3">
                <h2 className="text-xs font-black uppercase tracking-widest opacity-65">10 Financial Modules</h2>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => {
                          if (cat.id === 'compare') setPage('compare');
                          else { setCatFilter(cat.id); setPage('calculators'); }
                        }}
                        className={`rounded-xl border-[1.5px] p-3.5 flex items-center gap-2.5 text-left font-bold text-sm hover:border-[#D94E28] transition ${surface}`}
                      >
                        <Icon size={16} className="text-[#D94E28] shrink-0" />
                        <span className="truncate">{cat.name}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Popular Calculators */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black" style={{ fontFamily: 'Georgia, Cambria, serif' }}>Popular Tools</h2>
                  <button onClick={() => setPage('calculators')} className="text-xs font-black uppercase tracking-wider text-[#D94E28] flex items-center gap-1">
                    View all {CALCULATORS.length} <ChevronRight size={15} />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {CALCULATORS.filter((c) => c.popular).map((c) => (
                    <button key={c.id} onClick={() => openCalc(c.id)} className={`rounded-2xl border-[1.5px] p-5 text-left hover:shadow-[4px_4px_0px_#D94E28] transition flex flex-col justify-between ${surface}`}>
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#2563EB]">{c.category}</span>
                        <h3 className="font-black text-base mt-1">{c.name}</h3>
                        <p className="text-xs opacity-75 mt-1">{c.desc}</p>
                      </div>
                      <div className="mt-4 text-xs font-black text-[#D94E28] flex items-center gap-1">Open <ArrowUpRight size={13} /></div>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ==================== ALL CALCULATORS ==================== */}
          {page === 'calculators' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-black" style={{ fontFamily: 'Georgia, Cambria, serif' }}>All Calculators</h1>
                  <p className="text-sm opacity-75">{filtered.length} calculators available</p>
                </div>
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter calculators..." className={`px-4 py-2 rounded-xl border-[1.5px] text-sm w-full sm:w-72 outline-none ${surface}`} />
              </div>

              {recentSearches.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="opacity-60 font-bold">Recent:</span>
                  {recentSearches.map((s) => (
                    <button key={s} onClick={() => setQuery(s)} className={`px-2.5 py-1 rounded-md border font-bold ${surface}`}>{s}</button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button onClick={() => setCatFilter('all')} style={{ color: catFilter === 'all' ? '#fff' : undefined }} className={`px-3 py-1.5 rounded-lg border-[1.5px] text-xs font-black ${catFilter === 'all' ? 'bg-[#D94E28] text-white border-[#141413]' : surface}`}>All</button>
                {CATEGORIES.filter((c) => c.id !== 'compare').map((c) => (
                  <button key={c.id} onClick={() => setCatFilter(c.id)} style={{ color: catFilter === c.id ? '#fff' : undefined }} className={`px-3 py-1.5 rounded-lg border-[1.5px] text-xs font-black ${catFilter === c.id ? 'bg-[#D94E28] text-white border-[#141413]' : surface}`}>{c.name}</button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((c) => (
                  <div key={c.id} onClick={() => openCalc(c.id)} className={`rounded-2xl border-[1.5px] p-5 cursor-pointer hover:border-[#D94E28] transition flex flex-col justify-between ${surface}`}>
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#2563EB]">{c.category}</span>
                        <button onClick={(e) => { e.stopPropagation(); toggleFav(c.id); }} className="text-[#D97706]"><Star size={14} fill={favorites.includes(c.id) ? 'currentColor' : 'none'} /></button>
                      </div>
                      <h3 className="font-black text-base mt-1">{c.name}</h3>
                      <p className="text-xs opacity-75 mt-1">{c.desc}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-current/10 text-xs font-black text-[#D94E28] flex items-center justify-between">
                      Launch <ChevronRight size={14} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== CALCULATOR WORKSPACE ==================== */}
          {page === 'calculator' && (
            <CalculatorWorkspace calcId={activeCalcId} initialInputs={initialInputs} dark={dark} isFav={favorites.includes(activeCalcId)} onToggleFav={toggleFav} onSave={saveHist} onOpenCalc={openCalc} notify={notify} />
          )}

          {/* ==================== COMPARE STUDIO ==================== */}
          {page === 'compare' && <ComparisonStudio dark={dark} />}

          {/* ==================== DASHBOARD ==================== */}
          {page === 'dashboard' && (
            <div className="space-y-6">
              <h1 className="text-3xl font-black" style={{ fontFamily: 'Georgia, Cambria, serif' }}>Dashboard</h1>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiBox label="Calculators" value={CALCULATORS.length} tone="accent" dark={dark} />
                <KpiBox label="Favorites" value={favorites.length} tone="cobalt" dark={dark} />
                <KpiBox label="Saved Runs" value={history.length} dark={dark} />
                <KpiBox label="Modules" value={CATEGORIES.length} dark={dark} />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className={`rounded-2xl border-[1.5px] p-5 space-y-2.5 ${surface}`}>
                  <h2 className="font-black text-xs uppercase tracking-widest">Pinned Favorites</h2>
                  {favorites.map((id) => {
                    const c = CALCULATORS.find((x) => x.id === id);
                    if (!c) return null;
                    return (
                      <button key={id} onClick={() => openCalc(id)} className={`w-full flex items-center justify-between p-3 rounded-xl border text-left font-bold text-sm hover:border-[#D94E28] ${dark ? 'bg-[#121110] border-[#F4EFE6]/15' : 'bg-[#F5F2EB] border-[#141413]/15'}`}>
                        <span>{c.name}</span>
                        <ArrowUpRight size={15} className="text-[#D94E28]" />
                      </button>
                    );
                  })}
                </div>
                <div className={`rounded-2xl border-[1.5px] p-5 space-y-2.5 ${surface}`}>
                  <h2 className="font-black text-xs uppercase tracking-widest">Recent Calculations</h2>
                  {history.length === 0 ? <p className="text-sm opacity-65">No saved records yet.</p> : history.slice(0, 5).map((h) => (
                    <div key={h.id} className={`p-3 rounded-xl border flex items-center justify-between ${dark ? 'bg-[#121110] border-[#F4EFE6]/15' : 'bg-[#F5F2EB] border-[#141413]/15'}`}>
                      <div>
                        <div className="font-bold text-sm">{h.label || h.name}</div>
                        <div className="text-xs text-[#D94E28] font-bold">{h.summary}</div>
                      </div>
                      <button onClick={() => openCalc(h.calcId, h.inputs)} className="text-xs font-black text-[#2563EB]">Reopen</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== HISTORY ==================== */}
          {page === 'history' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-black" style={{ fontFamily: 'Georgia, Cambria, serif' }}>Calculation History</h1>
                {history.length > 0 && (
                  <button onClick={() => { setHistory([]); notify('History cleared.'); }} className="px-3.5 py-2 rounded-lg border-[1.5px] border-[#141413] bg-[#D94E28] text-white text-xs font-black">
                    Clear All
                  </button>
                )}
              </div>
              {history.length === 0 ? (
                <div className={`rounded-2xl border-[1.5px] p-8 text-center text-sm opacity-75 ${surface}`}>Click Save inside any calculator to store snapshots locally.</div>
              ) : (
                <div className="space-y-3">
                  {history.map((h) => (
                    <div key={h.id} className={`rounded-2xl border-[1.5px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${surface}`}>
                      {editingId === h.id ? (
                        <div className="flex gap-2 flex-1">
                          <input value={editingLabel} onChange={(e) => setEditingLabel(e.target.value)} className={`px-3 py-1.5 rounded-lg border text-sm flex-1 ${surface}`} />
                          <button onClick={() => { setHistory(history.map((x) => (x.id === h.id ? { ...x, label: editingLabel } : x))); setEditingId(null); }} className="px-3 py-1.5 rounded-lg bg-[#65A30D] text-white text-xs font-bold">Save</button>
                        </div>
                      ) : (
                        <div>
                          <div className="font-black text-base">{h.label || h.name}</div>
                          <div className="text-xs font-bold text-[#D94E28]">{h.summary} · <span className="opacity-60 text-current">{h.time}</span></div>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <button onClick={() => openCalc(h.calcId, h.inputs)} className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold">Reopen</button>
                        <button onClick={() => { setEditingId(h.id); setEditingLabel(h.label || h.name); }} className={`p-1.5 rounded-lg border ${surface}`}><Edit3 size={14} /></button>
                        <button onClick={() => setHistory(history.filter((x) => x.id !== h.id))} className="p-1.5 rounded-lg border text-[#D94E28]"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== FAVORITES ==================== */}
          {page === 'favorites' && (
            <div className="space-y-5">
              <h1 className="text-3xl font-black" style={{ fontFamily: 'Georgia, Cambria, serif' }}>Favorites</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {favorites.map((id) => {
                  const c = CALCULATORS.find((x) => x.id === id);
                  if (!c) return null;
                  return (
                    <div key={id} className={`rounded-2xl border-[1.5px] p-5 flex flex-col justify-between ${surface}`}>
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase text-[#2563EB]">{c.category}</span>
                          <button onClick={() => toggleFav(id)} className="text-[#D97706]"><Star size={15} fill="currentColor" /></button>
                        </div>
                        <h3 className="font-black text-base mt-1">{c.name}</h3>
                        <p className="text-xs opacity-75 mt-1">{c.desc}</p>
                      </div>
                      <button onClick={() => openCalc(id)} className="mt-4 text-xs font-black text-[#D94E28] text-left">Open calculator →</button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== GUIDES ==================== */}
          <Suspense fallback={<div role="status" className="rounded-xl p-5 opacity-65">Loading page…</div>}>
            {page === 'guides' && <GuideHub dark={dark} onOpenGuide={openGuide} onOpenCalc={openCalc} bookmarks={guideBookmarks} onToggleBookmark={toggleGuideBookmark} />}
            {page === 'guide' && <GuideArticle slug={activeGuideSlug} dark={dark} onBack={backToGuides} onOpenGuide={openGuide} onOpenCalc={openCalc} bookmarks={guideBookmarks} onToggleBookmark={toggleGuideBookmark} />}
            {page === 'about' && <AboutPage dark={dark} onHome={() => navigatePage('home')} onNavigate={navigatePage} />}
            {page === 'contact' && <ContactPage dark={dark} onHome={() => navigatePage('home')} />}
            {page === 'privacy' && <PrivacyPage dark={dark} onHome={() => navigatePage('home')} onNavigate={navigatePage} />}
            {page === 'terms' && <TermsPage dark={dark} onHome={() => navigatePage('home')} onNavigate={navigatePage} />}
          </Suspense>
        </main>

        <footer className={`border-t-[1.5px] px-4 sm:px-6 py-5 text-xs opacity-75 print:hidden ${surface}`}>
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span><strong>FINWise</strong> — Calculate Smarter. Plan Better. Grow Financially.</span>
            <span>FINWise provides financial calculations and educational estimates for informational purposes only.</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

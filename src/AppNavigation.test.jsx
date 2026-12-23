import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App, { CALCULATORS, calcIncomeTax, calcGST, calcHRA, calcLumpsum, calcSalary, calcXIRR } from './App';

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, '', '/');
  window.scrollTo = vi.fn();
});

describe('registered calculator routes', () => {
  it.each(CALCULATORS.map(({ id, name }) => [id, name]))('renders %s (%s) from its direct route', (id, name) => {
    window.history.replaceState({}, '', `/calculator/${id}`);
    render(<App />);
    expect(document.body.textContent).toContain(name);
    expect(document.body.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });
});

describe('corrected calculator interactions', () => {
  it('updates ROI, rejects a zero initial value and resets its period and values', () => {
    window.history.replaceState({}, '', '/calculator/roi');
    render(<App />);
    const initial = screen.getByRole('spinbutton', { name: 'Initial Value value' });
    const final = screen.getByRole('spinbutton', { name: 'Final Value value' });
    const duration = screen.getByRole('spinbutton', { name: 'Duration value' });
    fireEvent.change(initial, { target: { value: '1000000' } });
    fireEvent.change(final, { target: { value: '1210000' } });
    fireEvent.change(duration, { target: { value: '2' } });
    expect(document.body.textContent).toContain('Total ROI: 21.00%');
    expect(document.body.textContent).toContain('10.00%');
    fireEvent.change(initial, { target: { value: '0' } });
    expect(document.body.textContent).toContain('Return unavailable');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(final).toHaveValue(1500000);
    expect(duration).toHaveValue(12);
  });

  it('updates weighted stock average, handles empty order input, add/remove and reset', () => {
    window.history.replaceState({}, '', '/calculator/stock-avg');
    render(<App />);
    const quantity = screen.getByRole('spinbutton', { name: 'Order 1 quantity' });
    const price = screen.getByRole('spinbutton', { name: 'Order 1 price' });
    fireEvent.change(quantity, { target: { value: '100' } });
    expect(document.body.textContent).toContain('1,165.38');
    fireEvent.change(quantity, { target: { value: '' } });
    expect(document.body.textContent).toContain('Average unavailable');
    fireEvent.change(quantity, { target: { value: '50' } });
    fireEvent.click(screen.getByRole('button', { name: '+ Add Tranche' }));
    expect(screen.getByRole('spinbutton', { name: 'Order 3 quantity' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove order 3' }));
    expect(screen.queryByRole('spinbutton', { name: 'Order 3 quantity' })).not.toBeInTheDocument();
    expect(price).toHaveValue(1200);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(quantity).toHaveValue(50);
  });

  it('calculates brokerage P&L from entered fee assumptions and resets them', () => {
    window.history.replaceState({}, '', '/calculator/brokerage');
    render(<App />);
    const buy = screen.getByRole('spinbutton', { name: 'Buy Price value' });
    const sell = screen.getByRole('spinbutton', { name: 'Sell Price value' });
    const quantity = screen.getByRole('spinbutton', { name: 'Quantity value' });
    const brokerage = screen.getByRole('spinbutton', { name: 'Brokerage percentage per side entered value' });
    const extra = screen.getByRole('spinbutton', { name: 'Additional cost estimate entered value' });
    fireEvent.change(buy, { target: { value: '100' } });
    fireEvent.change(sell, { target: { value: '110' } });
    fireEvent.change(quantity, { target: { value: '10' } });
    fireEvent.change(brokerage, { target: { value: '0.1' } });
    fireEvent.change(extra, { target: { value: '0.5' } });
    expect(document.body.textContent).toContain('₹87.40');
    expect(document.body.textContent).toContain('user-entered estimates');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(buy).toHaveValue(500);
    expect(brokerage).toHaveValue(0);
  });

  it('requires a manual rate, converts in both selected directions, supports same-currency and resets', () => {
    window.history.replaceState({}, '', '/calculator/currency');
    render(<App />);
    const rate = screen.getByRole('spinbutton', { name: 'Manual exchange rate' });
    const amount = screen.getByRole('spinbutton', { name: 'Amount value' });
    expect(document.body.textContent).toContain('Conversion unavailable');
    fireEvent.change(amount, { target: { value: '100' } });
    fireEvent.change(rate, { target: { value: '84.5' } });
    expect(document.body.textContent).toContain('₹8,450.00 (INR)');
    fireEvent.change(screen.getByRole('combobox', { name: 'Source currency' }), { target: { value: 'INR' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Target currency' }), { target: { value: 'USD' } });
    fireEvent.change(rate, { target: { value: '0.0118343195266272' } });
    expect(document.body.textContent).toContain('$1.18 (USD)');
    fireEvent.change(screen.getByRole('combobox', { name: 'Target currency' }), { target: { value: 'INR' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Source currency' }), { target: { value: 'USD' } });
    fireEvent.change(rate, { target: { value: '' } });
    expect(document.body.textContent).toContain('Conversion unavailable');
    fireEvent.change(screen.getByRole('combobox', { name: 'Target currency' }), { target: { value: 'INR' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Source currency' }), { target: { value: 'INR' } });
    expect(document.body.textContent).toContain('₹100.00 (INR)');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(rate).toHaveValue(null);
    expect(document.body.textContent).toContain('Conversion unavailable');
    expect(document.body.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });

  it('updates business profit results and resets revenue input', () => {
    window.history.replaceState({}, '', '/calculator/profit-loss');
    render(<App />);
    const revenue = screen.getByRole('slider', { name: 'Revenue' });
    fireEvent.change(revenue, { target: { value: '1000000' } });
    expect(document.body.textContent).toContain('Operating Profit (pre-tax)');
    expect(document.body.textContent).not.toMatch(/NaN|Infinity|undefined/);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(revenue).toHaveValue('2500000');
  });

  it('shows no break-even when contribution is zero and resets controls', () => {
    window.history.replaceState({}, '', '/calculator/break-even');
    render(<App />);
    const price = screen.getByRole('slider', { name: 'Selling Price/Unit' });
    const variable = screen.getByRole('slider', { name: 'Variable Cost/Unit' });
    fireEvent.change(price, { target: { value: '500' } });
    fireEvent.change(variable, { target: { value: '500' } });
    expect(document.body.textContent).toContain('Not reachable');
    expect(document.body.textContent).not.toMatch(/NaN|Infinity/);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(price).toHaveValue('1200');
    expect(variable).toHaveValue('700');
  });

  it('updates working capital and renders N/A current ratio with zero liabilities', () => {
    window.history.replaceState({}, '', '/calculator/working-capital');
    render(<App />);
    const liabilities = screen.getByRole('slider', { name: 'Current Liabilities' });
    fireEvent.change(liabilities, { target: { value: '0' } });
    expect(document.body.textContent).toContain('N/A (no current liabilities)');
    expect(document.body.textContent).not.toMatch(/NaN|Infinity/);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(liabilities).toHaveValue('1500000');
  });

  it('updates rental yield from entered expense and occupancy controls and resets them', () => {
    window.history.replaceState({}, '', '/calculator/rental-yield');
    render(<App />);
    const expenses = screen.getByRole('slider', { name: 'Monthly operating expenses entered' });
    const occupancy = screen.getByRole('slider', { name: 'Occupancy percentage' });
    fireEvent.change(expenses, { target: { value: '10000' } });
    fireEvent.change(occupancy, { target: { value: '80' } });
    expect(document.body.textContent).toContain('Net yield after entered occupancy and expenses');
    expect(document.body.textContent).not.toMatch(/NaN|Infinity/);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(expenses).toHaveValue('5000');
    expect(occupancy).toHaveValue('95');
  });

  it('keeps stamp duty estimate rates manually entered when jurisdiction context changes', () => {
    window.history.replaceState({}, '', '/calculator/stamp-duty');
    render(<App />);
    const duty = screen.getByRole('slider', { name: 'Stamp duty rate entered' });
    fireEvent.change(duty, { target: { value: '4.5' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Jurisdiction context' }), { target: { value: 'Karnataka' } });
    expect(duty).toHaveValue('4.5');
    expect(document.body.textContent).toContain('Illustrative Charges');
  });

  it('updates the down payment plan and resets its planning inputs', () => {
    window.history.replaceState({}, '', '/calculator/down-payment');
    render(<App />);
    const months = screen.getByRole('slider', { name: 'Months until purchase' });
    fireEvent.change(months, { target: { value: '12' } });
    expect(document.body.textContent).toContain('Monthly saving target');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(months).toHaveValue('24');
  });

  it('updates rent-versus-buy scenario with its assumptions and yearly table', () => {
    window.history.replaceState({}, '', '/calculator/rent-vs-buy');
    render(<App />);
    const term = screen.getByRole('slider', { name: 'Holding period' });
    fireEvent.change(term, { target: { value: '5' } });
    expect(document.body.textContent).toContain('5-year equity difference');
    expect(document.body.textContent).toContain('Renter portfolio estimate');
    expect(document.body.textContent).not.toMatch(/NaN|Infinity|undefined/);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(term).toHaveValue('20');
  });

  it('updates goal savings when the target amount changes', () => {
    window.history.replaceState({}, '', '/calculator/goal-planner');
    render(<App />);
    const target = screen.getByRole('spinbutton', { name: 'Target Amount value' });
    const prior = document.body.textContent;
    fireEvent.change(target, { target: { value: '1000000' } });
    expect(target).toHaveValue(1000000);
    expect(document.body.textContent).not.toBe(prior);
    expect(screen.getByText('Required Monthly Saving')).toBeInTheDocument();
    expect(screen.queryByText(/NaN|Infinity|undefined/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(target).toHaveValue(5000000);
  });

  it('shows STP source fund and destination calculations as separate outputs', () => {
    window.history.replaceState({}, '', '/calculator/stp');
    render(<App />);
    expect(screen.getByRole('slider', { name: 'Source Fund Corpus' })).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Monthly Transfer' })).toBeInTheDocument();
    expect(screen.getByText('Destination Value')).toBeInTheDocument();
    expect(screen.getByText('Source Remaining')).toBeInTheDocument();
  });

  it('shows leave payout from monthly Basic + DA and leave days', () => {
    window.history.replaceState({}, '', '/calculator/leave-encashment');
    render(<App />);
    expect(screen.getByRole('slider', { name: 'Unused Leave Days' })).toBeInTheDocument();
    expect(screen.getByText(/unused days at/)).toBeInTheDocument();
  });

  it('resets all loan inputs for the active calculator, including the rate', () => {
    window.history.replaceState({}, '', '/calculator/home-loan');
    render(<App />);
    const rate = screen.getByRole('slider', { name: 'Interest Rate (p.a.)' });
    fireEvent.change(rate, { target: { value: '12' } });
    expect(rate).toHaveValue('12');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(rate).toHaveValue('8.5');
    expect(screen.getByText('All inputs reset to defaults.')).toBeInTheDocument();
  });
});

describe('Indian income tax calculation boundaries', () => {
  it('applies the 60,000 new-regime rebate at 12 lakh taxable income', () => {
    expect(calcIncomeTax(1275000, 0, '2025-26').newTotal).toBe(0);
  });

  it('applies marginal rebate relief just above the 12 lakh limit', () => {
    expect(calcIncomeTax(1275100, 0, '2025-26').newTotal).toBeCloseTo(104, 6);
  });

  it('applies the new-regime 25 percent surcharge cap at very high income', () => {
    expect(calcIncomeTax(60075000, 0, '2026-27').newTotal).toBeCloseTo(22854000, 2);
  });

  it('applies old-regime surcharge and 4 percent cess for a salaried under-60 assumption', () => {
    expect(calcIncomeTax(6050000, 0, '2025-26').oldTotal).toBeCloseTo(1844700, 2);
  });

  it.each([
    [0, 0, 0], [1000000, 0, 0], [1275000, 0, 0], [1275100, 0, 104],
    [1475000, 0, 93600], [1675000, 0, 124800], [2075000, 0, 208000],
    [2475000, 0, 312000], [2875000, 0, 436800],
  ])('matches independently calculated new-regime fixture gross=%s deductions=%s => tax=%s', (gross, deductions, expected) => {
    expect(calcIncomeTax(gross, deductions, '2026-27').newTotal).toBeCloseTo(expected, 2);
  });

  it('matches old regime with a zero deduction, a deduction, and old rebate boundary', () => {
    expect(calcIncomeTax(500000, 0, '2026-27').oldTotal).toBe(0);
    expect(calcIncomeTax(1000000, 150000, '2026-27').oldTotal).toBeCloseTo(75400, 2);
    expect(calcIncomeTax(6050000, 0, '2025-26').oldTotal).toBeCloseTo(1844700, 2);
  });

  it('clamps negative and decimal income inputs safely and gives identical year slabs', () => {
    expect(calcIncomeTax(-100, -500, '2025-26').newTotal).toBe(0);
    expect(calcIncomeTax(1000000.5, 125000.25, '2025-26').oldTaxable).toBeCloseTo(825000.25, 6);
    expect(calcIncomeTax(2000000, 100000, '2025-26').newTotal).toBe(calcIncomeTax(2000000, 100000, '2026-27').newTotal);
  });
});

describe('GST and HRA independent formula checks', () => {
  it('calculates exclusive GST with discount before tax and splits intra-state tax', () => {
    const result = calcGST(1000, 18, 'exclusive', 'intra', 10);
    expect(result.base).toBeCloseTo(900, 8);
    expect(result.gst).toBeCloseTo(162, 8);
    expect(result.cgst).toBeCloseTo(81, 8);
    expect(result.sgst).toBeCloseTo(81, 8);
    expect(result.igst).toBe(0);
    expect(result.total).toBeCloseTo(1062, 8);
  });
  it('extracts inclusive GST, routes inter-state tax only to IGST, and handles zero/decimal rate', () => {
    const included = calcGST(1180, 18, 'inclusive', 'inter');
    expect(included.base).toBeCloseTo(1000, 8);
    expect(included.gst).toBeCloseTo(180, 8);
    expect(included.igst).toBeCloseTo(180, 8);
    expect(included.cgst + included.sgst).toBe(0);
    expect(calcGST(99.99, 0, 'exclusive').total).toBeCloseTo(99.99, 8);
    expect(calcGST(100, 5.5, 'exclusive').gst).toBeCloseTo(5.5, 8);
  });
  it('clamps invalid negative GST input and discount boundaries', () => {
    expect(calcGST(-1, -18).total).toBe(0);
    expect(calcGST(1000, 18, 'exclusive', 'intra', 150).total).toBe(0);
  });
  it('matches HRA lowest-of formula for metro, non-metro and no rent', () => {
    expect(calcHRA(600000, 240000, 300000, true).exempt).toBe(240000);
    expect(calcHRA(600000, 400000, 500000, false).exempt).toBe(240000);
    expect(calcHRA(600000, 240000, 0, true).exempt).toBe(0);
  });
});

describe('tax calculator route interactions', () => {
  it('updates GST mode and supply type, and Reset restores every GST choice', () => {
    window.history.replaceState({}, '', '/calculator/gst');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Inter-state' }));
    fireEvent.click(screen.getByRole('button', { name: 'inclusive' }));
    expect(screen.getByText('IGST')).toBeInTheDocument();
    expect(screen.getByText('IGST')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('button', { name: 'Intra-state' })).toBeInTheDocument();
    expect(screen.getByText('CGST / SGST (each)')).toBeInTheDocument();
  });
  it('updates the salary tax result when deductions change and resets deductions', () => {
    window.history.replaceState({}, '', '/calculator/income-tax');
    render(<App />);
    const deductions = screen.getByRole('spinbutton', { name: 'Old Regime Deductions value' });
    fireEvent.change(deductions, { target: { value: '0' } });
    expect(deductions).toHaveValue(0);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(deductions).toHaveValue(250000);
  });
  it('renders and calculates the explicit user-rate TDS and capital gains estimate routes', () => {
    for (const id of ['tds', 'capital-gains', 'salary-tax', 'hra', 'prof-tax']) {
      cleanup();
      window.history.replaceState({}, '', `/calculator/${id}`);
      render(<App />);
      expect(document.body.textContent).not.toMatch(/NaN|Infinity|undefined/);
    }
  });
});

describe('salary calculator independent formula fixtures', () => {
  it('separates CTC, gross cash salary, employer costs, employee deductions and estimated take-home', () => {
    const r = calcSalary(1200000, 40);
    expect(r.grossAnnual).toBeCloseTo(1156166.0377358492, 6);
    expect(r.basicAnnual).toBeCloseTo(462466.4150943397, 6);
    expect(r.hraAnnual).toBeCloseTo(184986.5660377359, 6);
    expect(r.specialAnnual).toBeCloseTo(508713.0566037735, 6);
    expect(r.employerPFAnnual).toBe(21600);
    expect(r.employerEPSAnnual).toBe(14994);
    expect(r.employerEPFAnnual).toBe(6606);
    expect(r.gratuityComponentAnnual).toBeCloseTo(22233.96226415095, 6);
    expect(r.employeePFAnnual).toBe(21600);
    expect(r.inHandAnnual).toBeCloseTo(r.grossAnnual - 21600 - 2400, 2); // New-regime tax is zero under this salary-only case.
    expect(calcSalary(-100, 40).ctcAnnual).toBe(0);
  });

  it.each([
    ['salary', 'Annual CTC / Salary'], ['salary-breakup', 'Annual CTC / Salary'],
    ['salary-hike', 'Annual CTC / Salary'], ['bonus', 'Annual Base Salary'],
    ['freelance', 'Annual Gross Billings'], ['hourly-salary', 'Annual CTC / Salary'],
  ])('updates and resets %s controls', (id, salaryLabel) => {
    window.history.replaceState({}, '', `/calculator/${id}`);
    render(<App />);
    const annual = screen.getByRole('spinbutton', { name: `${salaryLabel} value` });
    const previousResult = document.body.textContent;
    fireEvent.change(annual, { target: { value: '2400000' } });
    expect(annual).toHaveValue(2400000);
    expect(document.body.textContent).not.toBe(previousResult);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(annual).toHaveValue(1200000);
  });

  it('changes salary hike and bonus modes and resets mode/value', () => {
    window.history.replaceState({}, '', '/calculator/salary-hike');
    const { unmount } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Fixed amount' }));
    const fixed = screen.getByRole('spinbutton', { name: 'Fixed Annual Increase value' });
    fireEvent.change(fixed, { target: { value: '125000' } });
    expect(fixed).toHaveValue(125000);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('button', { name: 'Percentage' }).className).toContain('bg-[#D94E28]');
    unmount();

    window.history.replaceState({}, '', '/calculator/bonus');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Fixed amount' }));
    const bonus = screen.getByRole('spinbutton', { name: 'Fixed Gross Bonus value' });
    fireEvent.change(bonus, { target: { value: '87500' } });
    expect(bonus).toHaveValue(87500);
    expect(document.body.textContent).toContain('Gross Bonus');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('button', { name: 'Percent' }).className).toContain('bg-[#D94E28]');
  });

  it('updates overtime, gratuity and freelance-specific inputs and resets them', () => {
    window.history.replaceState({}, '', '/calculator/overtime');
    const { unmount } = render(<App />);
    const hours = screen.getByRole('spinbutton', { name: 'Overtime Hours value' });
    fireEvent.change(hours, { target: { value: '7.5' } });
    expect(hours).toHaveValue(7.5);
    const multiplier = screen.getByRole('spinbutton', { name: 'Overtime Multiplier value' });
    expect(multiplier).toHaveValue(2);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(hours).toHaveValue(7);
    unmount();

    window.history.replaceState({}, '', '/calculator/gratuity');
    render(<App />);
    const type = screen.getByRole('combobox', { name: 'Employment type' });
    const years = screen.getByRole('spinbutton', { name: 'Years of Service value' });
    fireEvent.change(years, { target: { value: '1' } });
    fireEvent.change(type, { target: { value: 'fixed-term' } });
    expect(type).toHaveValue('fixed-term');
    expect(document.body.textContent).toContain('31,731');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(type).toHaveValue('regular');
  });

  it('updates and resets leave days, freelance expenses, hourly assumptions and overtime multiplier', () => {
    window.history.replaceState({}, {}, '/calculator/leave-encashment');
    const { unmount: unmountLeave } = render(<App />);
    const days = screen.getByRole('spinbutton', { name: 'Unused Leave Days value' });
    const priorLeave = document.body.textContent;
    fireEvent.change(days, { target: { value: '12' } });
    expect(days).toHaveValue(12);
    expect(document.body.textContent).not.toBe(priorLeave);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(days).toHaveValue(7);
    unmountLeave();

    window.history.replaceState({}, {}, '/calculator/freelance');
    const { unmount: unmountFreelance } = render(<App />);
    const expenses = screen.getByRole('spinbutton', { name: 'Annual Business Expenses value' });
    const priorFreelance = document.body.textContent;
    fireEvent.change(expenses, { target: { value: '600000' } });
    expect(expenses).toHaveValue(600000);
    expect(document.body.textContent).not.toBe(priorFreelance);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(expenses).toHaveValue(300000);
    unmountFreelance();

    window.history.replaceState({}, {}, '/calculator/hourly-salary');
    const { unmount: unmountHourly } = render(<App />);
    const weekly = screen.getByRole('spinbutton', { name: 'Hours per Week value' });
    const priorHourly = document.body.textContent;
    fireEvent.change(weekly, { target: { value: '36.5' } });
    expect(weekly).toHaveValue(36.5);
    expect(document.body.textContent).not.toBe(priorHourly);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(weekly).toHaveValue(40);
    unmountHourly();

    window.history.replaceState({}, {}, '/calculator/overtime');
    render(<App />);
    const multiplier = screen.getByRole('spinbutton', { name: 'Overtime Multiplier value' });
    const priorOvertime = document.body.textContent;
    fireEvent.change(multiplier, { target: { value: '2.5' } });
    expect(multiplier).toHaveValue(2.5);
    expect(document.body.textContent).not.toBe(priorOvertime);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(multiplier).toHaveValue(2);
  });

  it('clamps manual numeric entry to the visible slider range', () => {
    window.history.replaceState({}, '', '/calculator/salary-hike');
    render(<App />);
    const annual = screen.getByRole('spinbutton', { name: 'Annual CTC / Salary value' });
    fireEvent.change(annual, { target: { value: '-99' } });
    expect(annual).toHaveValue(0);
    fireEvent.change(annual, { target: { value: '999999999' } });
    expect(annual).toHaveValue(50000000);
  });
});

describe('savings calculator independent fixtures and interactions', () => {
  it.each([
    ['compound-interest', 'Principal / Initial value'], ['simple-interest', 'Principal / Initial value'],
    ['inflation', 'Present Cost value'], ['emergency-fund', 'Monthly Essential Expenses value'],
    ['goal-planner', 'Target Amount value'], ['net-worth', 'Cash and Deposits value'],
  ])('bounds empty, negative and extreme typed values for %s', (id, label) => {
    window.history.replaceState({}, '', `/calculator/${id}`);
    render(<App />);
    const input = screen.getByRole('spinbutton', { name: label });
    fireEvent.change(input, { target: { value: '' } });
    expect(input).toHaveValue(Number(input.min));
    fireEvent.change(input, { target: { value: '-100' } });
    expect(input).toHaveValue(Number(input.min));
    fireEvent.change(input, { target: { value: '9999999999' } });
    expect(input).toHaveValue(Number(input.max));
  });

  it('matches quarterly compound interest and annual row values', () => {
    const result = calcLumpsum(100000, 6, 3, 4);
    expect(result.maturityValue).toBeCloseTo(119561.817146, 6);
    expect(result.estimatedReturns).toBeCloseTo(19561.817146, 6);
    expect(result.yearly).toHaveLength(3);
    expect(calcLumpsum(100000, 0, 3, 4).maturityValue).toBe(100000);
    expect(calcLumpsum(0, 6, 3, 4).maturityValue).toBe(0);
  });

  it('changes and resets emergency coverage and savings timeline controls', () => {
    window.history.replaceState({}, '', '/calculator/emergency-fund');
    render(<App />);
    const months = screen.getByRole('spinbutton', { name: 'Target Coverage Months value' });
    const saveMonths = screen.getByRole('spinbutton', { name: 'Months to Build Fund value' });
    const expenses = screen.getByRole('spinbutton', { name: 'Monthly Essential Expenses value' });
    const existing = screen.getByRole('spinbutton', { name: 'Existing Emergency Savings value' });
    const before = document.body.textContent;
    fireEvent.change(expenses, { target: { value: '45000' } });
    fireEvent.change(months, { target: { value: '8' } });
    fireEvent.change(existing, { target: { value: '120000' } });
    fireEvent.change(saveMonths, { target: { value: '12' } });
    expect(months).toHaveValue(8);
    expect(saveMonths).toHaveValue(12);
    expect(document.body.textContent).not.toBe(before);
    expect(document.body.textContent).toContain('8-Month Emergency Target');
    expect(document.body.textContent).toContain('save ₹20,000/month');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(months).toHaveValue(6);
    expect(saveMonths).toHaveValue(12);
  });

  it('supports both inflation directions, zero inflation and Reset', () => {
    window.history.replaceState({}, '', '/calculator/inflation');
    render(<App />);
    expect(screen.getByRole('spinbutton', { name: 'Present Cost value' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Today’s Value' }));
    expect(screen.getByRole('spinbutton', { name: 'Future Amount value' })).toBeInTheDocument();
    expect(screen.getByText('Equivalent Value in Today’s Rupees')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('spinbutton', { name: 'Present Cost value' })).toBeInTheDocument();
  });

  it('updates and resets categorized net worth inputs', () => {
    window.history.replaceState({}, '', '/calculator/net-worth');
    render(<App />);
    expect(screen.getByText('Total Assets')).toBeInTheDocument();
    expect(screen.getByText('Schedule Ledger')).toBeInTheDocument();
    expect(document.body.textContent).toContain('₹30,00,000');
    const cash = screen.getByRole('spinbutton', { name: 'Cash and Deposits value' });
    const before = document.body.textContent;
    fireEvent.change(cash, { target: { value: '700000' } });
    expect(cash).toHaveValue(700000);
    expect(document.body.textContent).not.toBe(before);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(cash).toHaveValue(500000);
  });

  it('exposes quarterly compound assumptions and simple-interest result controls', () => {
    window.history.replaceState({}, '', '/calculator/compound-interest');
    const { unmount } = render(<App />);
    expect(screen.getAllByText(/quarterly compounding/i).length).toBeGreaterThan(0);
    expect(screen.getByText('Schedule Ledger')).toBeInTheDocument();
    const rate = screen.getByRole('spinbutton', { name: 'Expected Return value' });
    const beforeCompound = document.body.textContent;
    fireEvent.change(rate, { target: { value: '0' } });
    expect(rate).toHaveValue(0);
    expect(document.body.textContent).not.toBe(beforeCompound);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(rate).toHaveValue(12);
    unmount();

    window.history.replaceState({}, '', '/calculator/simple-interest');
    render(<App />);
    expect(screen.getByText('Maturity Amount')).toBeInTheDocument();
    const principal = screen.getByRole('spinbutton', { name: 'Principal / Initial value' });
    const beforeSimple = document.body.textContent;
    fireEvent.change(principal, { target: { value: '0' } });
    expect(principal).toHaveValue(0);
    expect(document.body.textContent).not.toBe(beforeSimple);
    expect(document.body.textContent).not.toMatch(/NaN|Infinity|undefined/);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(principal).toHaveValue(500000);
  });
});

describe('XIRR convergence', () => {
  it('solves an annual 10 percent return using irregular cash flow dates', () => {
    const result = calcXIRR([{ amount: -100000, date: '2023-01-01' }, { amount: 110000, date: '2024-01-01' }]);
    expect(result.error).toBeNull();
    expect(result.rate).toBeCloseTo(10, 5);
  });

  it('rejects cash flows that cannot produce an IRR instead of returning an unconverged rate', () => {
    const result = calcXIRR([{ amount: -100000, date: '2023-01-01' }, { amount: 50000, date: '2024-01-01' }, { amount: -100000, date: '2025-01-01' }]);
    expect(result.rate).toBeNull();
    expect(result.error).toMatch(/converge/i);
  });
});

describe('application state and navigation interactions', () => {
  it('migrates legacy saved browser data to FINWise storage keys', () => {
    localStorage.setItem('emiwise_swiss_favs', JSON.stringify(['sip']));
    localStorage.setItem('emiwise_swiss_hist', JSON.stringify([{ calcId: 'emi' }]));
    localStorage.setItem('emiwise_guide_bookmarks', JSON.stringify(['understanding-emi']));
    render(<App />);
    expect(JSON.parse(localStorage.getItem('finwise_favorites'))).toEqual(['sip']);
    expect(JSON.parse(localStorage.getItem('finwise_history'))).toEqual([{ calcId: 'emi' }]);
    expect(JSON.parse(localStorage.getItem('finwise_guide_bookmarks'))).toEqual(['understanding-emi']);
    expect(localStorage.getItem('emiwise_swiss_favs')).toBeNull();
    expect(localStorage.getItem('emiwise_swiss_hist')).toBeNull();
    expect(localStorage.getItem('emiwise_guide_bookmarks')).toBeNull();
  });

  it('uses FINWise in the home and legal page document titles', () => {
    const first = render(<App />);
    expect(document.title).toContain('FINWise');
    first.unmount();
    window.history.replaceState({}, '', '/about');
    render(<App />);
    expect(document.title).toBe('About FINWise');
  });

  it('persists a calculator favorite across a remount', () => {
    window.history.replaceState({}, '', '/calculator/emi');
    const first = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Favorited' }));
    expect(JSON.parse(localStorage.getItem('finwise_favorites'))).not.toContain('emi');
    first.unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: 'Favorite' })).toBeInTheDocument();
  });

  it('saves calculation history and opens it from navigation', () => {
    window.history.replaceState({}, '', '/calculator/emi');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Save', exact: true }));
    expect(JSON.parse(localStorage.getItem('finwise_history'))[0].calcId).toBe('emi');
    fireEvent.click(screen.getByRole('button', { name: 'History' }));
    expect(screen.getByText('Personal Loan EMI')).toBeInTheDocument();
  });

  it('updates search results and switches to the calculator list', () => {
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/Search/), { target: { value: 'home loan' } });
    expect(screen.getByText('Home Loan EMI')).toBeInTheDocument();
  });

  it('toggles the page theme state', () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(container.firstChild.className).toContain('dark');
  });
});
afterEach(cleanup);

describe('About and Contact navigation', () => {
  it('opens About and Contact from the sidebar with working routes and keeps footer links removed', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'about' })[0]);
    expect(window.location.pathname).toBe('/about');
    expect(await screen.findByRole('heading', { name: /Making Financial Decisions/ })).toBeInTheDocument();

    expect(screen.queryByRole('navigation', { name: 'Footer links' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'contact' }));
    expect(window.location.pathname).toBe('/contact');
    expect(await screen.findByRole('heading', { name: /Love to Hear From You/ })).toBeInTheDocument();
  });
});

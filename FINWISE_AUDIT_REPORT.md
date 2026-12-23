# FINWise Functionality Audit Report

Audit date: 2026-12-23

## 1. Project Summary

- Existing Vite + React application inspected; no project replacement or redesign was performed.
- 62 calculator registry entries found in `src/App.jsx`.
- Dedicated product functions were added for Goal Savings, STP, Leave Encashment, Overtime Pay, PPF, Sukanya Samriddhi, and RD. Several other registry items still route through shared generic calculation branches and remain unverified.
- 11 fixed page paths are handled (`/`, `/about`, `/contact`, `/privacy`, `/terms`, `/guides`, `/calculators`, `/compare`, `/dashboard`, `/history`, `/favorites`, plus 2 dynamic calculator and guide detail route patterns). Unknown paths currently fall back to Overview rather than a not-found page.
- Interactive control count was not inventoried. Interactions are primarily inline in `App.jsx`, `GuideHub.jsx`, and `LegalPages.jsx`; there is no separate route framework configuration or API service layer.

## 2. Calculator Test Results

The route smoke test opens each registry entry and checks rendering. Product-level formula tests were added for the specifically named entries below. Other calculators remain unverified unless a row says otherwise.

| Calculator | Calculation | Validation | UI | Export | Status |
|---|---|---|---|---|---|
| Personal Loan EMI | Formula verified: reducing annuity; expected/actual ₹25,792.68 (tolerance ₹0.01); zero, decimal, extreme and max slider cases tested; per-route result update/reset tested; negative/empty/invalid month helper validation tested; status PARTIALLY VERIFIED. | Selected zero/decimal/large/min-max cases pass; complete calculator-specific edge matrix remains | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Home Loan EMI | Formula verified: reducing annuity; expected/actual ₹43,391.16 (tolerance ₹0.01); default, result update/reset tested; shared zero/decimal/extreme tests; status PARTIALLY VERIFIED. | Selected zero/decimal/large/min-max cases pass; complete calculator-specific edge matrix remains | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Car Loan EMI | Formula verified: reducing annuity; expected/actual ₹18,770.00 (tolerance ₹0.01); default, result update/reset tested; shared zero/decimal/extreme tests; status PARTIALLY VERIFIED. | Selected zero/decimal/large/min-max cases pass; complete calculator-specific edge matrix remains | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Bike Loan EMI | Formula verified: reducing annuity; expected/actual ₹25,792.68 (tolerance ₹0.01); default, result update/reset tested; shared zero/decimal/extreme tests; status PARTIALLY VERIFIED. | Selected zero/decimal/large/min-max cases pass; complete calculator-specific edge matrix remains | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Education Loan | Formula verified: reducing annuity; expected/actual ₹25,792.68 (tolerance ₹0.01); default, result update/reset tested; shared zero/decimal/extreme tests; status PARTIALLY VERIFIED. | Selected zero/decimal/large/min-max cases pass; complete calculator-specific edge matrix remains | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Gold Loan EMI | Formula verified: reducing annuity; expected/actual ₹25,792.68 (tolerance ₹0.01); default, result update/reset tested; shared zero/decimal/extreme tests; status PARTIALLY VERIFIED. | Selected zero/decimal/large/min-max cases pass; complete calculator-specific edge matrix remains | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Business Loan EMI | Formula verified: reducing annuity; expected/actual ₹25,792.68 (tolerance ₹0.01); default, result update/reset tested; shared zero/decimal/extreme tests; status PARTIALLY VERIFIED. | Selected zero/decimal/large/min-max cases pass; complete calculator-specific edge matrix remains | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Mortgage Calculator | Formula verified: reducing annuity; expected/actual ₹25,792.68 (tolerance ₹0.01); default, result update/reset tested; shared zero/decimal/extreme tests; status PARTIALLY VERIFIED. | Selected zero/decimal/large/min-max cases pass; complete calculator-specific edge matrix remains | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Loan Eligibility | Independent FOIR annuity PV case: expected/actual ₹5,181,230.93 at ₹120,000 income, ₹10,000 existing EMI, 10%, 20 years and 50% FOIR; UI control and reset tested; remaining boundaries/UI controls incomplete; PARTIALLY VERIFIED. | Selected zero/decimal/large/min-max cases pass; complete calculator-specific edge matrix remains | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Loan Prepayment | Independent month-by-month case: ₹1.2m at 10.5% for 60 months plus ₹5,000 extra/month yields expected/actual ₹73,584.03 net interest saved and 48 months; inputs/reset tested; more boundaries incomplete; PARTIALLY VERIFIED. | Selected formula, zero/decimal/extreme cases pass; additional direct invalid-input cases remain | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Balance Transfer | Separate same-term transfer formula: ₹1.2m, 10.5% current, 8.5% new, 60 months, ₹5,000 fee; expected/actual ₹65,370.57 net savings; UI new-rate/reset tested; more boundaries incomplete; PARTIALLY VERIFIED. | Selected formula, zero/decimal/extreme cases pass; additional direct invalid-input cases remain | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Loan Refinancing | Separate current-vs-new term formula: ₹1.2m, 10.5% current, 9.5% new, 60 months each, ₹5,000 fee; expected/actual ₹30,426.81 net savings; UI new-term/reset tested; more boundaries incomplete; PARTIALLY VERIFIED. | Selected formula, zero/decimal/extreme cases pass; additional direct invalid-input cases remain | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Part Payment | One-time after month 12 with unchanged EMI: ₹1.2m at 10.5% for 60 months, ₹100,000 payment; expected/actual interest saved ₹48,760.27; input/reset UI tested; overpayment/date boundaries incomplete; PARTIALLY VERIFIED. | Selected formula, zero/decimal/extreme cases pass; additional direct invalid-input cases remain | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Reverse EMI | Independent PV case: ₹25,000 target, 10.5%, 60 months gives expected/actual ₹1,163,120.68; zero and positive rates, control/reset tested; further UI/boundary checks remain; PARTIALLY VERIFIED. | Selected zero/decimal/large/min-max cases pass; complete calculator-specific edge matrix remains | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| Flat vs Reducing | Independent bisection: ₹1.2m, 10.5% flat, 60 months gives ₹30,500 flat EMI and 18.04270883% equivalent reducing APR; UI rate/reset tested; more boundaries/table checks remain; PARTIALLY VERIFIED. | Selected zero/decimal/large/min-max cases pass; complete calculator-specific edge matrix remains | Component-level result/update/reset checks pass for this route; not real browser-tested | NOT TESTED | PARTIALLY VERIFIED |
| SIP Calculator | Monthly annuity-due contributions; independent expected ₹12,809.33 for ₹1,000/mo, 12%, 1y Actual: Actual ₹12,809.33; prior zero-return case also passes | Selected ordinary/zero formula cases; negative/empty/edge controls remain | No calculator-specific UI result assertion | NOT TESTED | PARTIALLY VERIFIED |
| Step-Up SIP | Annual 10% contribution increase; independent expected ₹28,524.13 for ₹1,000/mo, 12%, 2y Actual: Actual ₹28,524.13; diff <₹0.01 | Two-year step-up case; input edge matrix outstanding | Dedicated step-up controls not tested | NOT TESTED | PARTIALLY VERIFIED |
| Lumpsum Calculator | Annual compounding; expected ₹12,100 for ₹10,000, 10%, 2y Actual: Actual ₹12,100 | Ordinary/zero rate cases; edge matrix outstanding | Route render only | NOT TESTED | PARTIALLY VERIFIED |
| SWP Calculator | Monthly returns credited before withdrawal; expected ₹542,264.07 withdrawn, exhausted month 16 for ₹500k/₹35k/mo/12% Actual: Actual ₹542,264.07; month 16 | Zero-return and positive-return cases pass; negative/empty edges outstanding | Route render only | NOT TESTED | PARTIALLY VERIFIED |
| STP Estimator | Source and destination independent compounding; expected ₹530,912.50 transferred; destination ₹1,865,918.09 Actual: Actual matches to <₹0.01 | Zero/invalid cases and positive-rate case pass | Product fields/results checked; full reset not checked | NOT TESTED | PARTIALLY VERIFIED |
| PPF Calculator | Monthly contributions capped at ₹150,000/year; expected ₹315,567.94 for ₹1k/mo, 7.1%, 15y Actual: Actual ₹315,567.94, model timing assumption | Zero rate, cap and duration cases pass; full edge inputs outstanding | Route render only | NOT TESTED | PARTIALLY VERIFIED |
| Fixed Deposit (FD) | Quarterly compounding; expected ₹1,177,235.50 for ₹500k, 7.2%, 12y Actual: Actual ₹1,177,235.50 | Rate and tenure boundary matrix outstanding | Route render only | NOT TESTED | PARTIALLY VERIFIED |
| Recurring Deposit (RD) | Monthly installments with quarterly-equivalent yield; selected expected ₹71,365.83 Actual: Actual ₹71,365.83, model assumption | Zero-rate/normal case pass; full edge matrix outstanding | Route render only | NOT TESTED | PARTIALLY VERIFIED |
| Sukanya Samriddhi | Contribution ends after year 15; capped 21y projection expected ₹6,932,647.84 for ₹15k/mo, 8.2% Actual: Actual ₹6,932,647.84, model timing assumption | Zero-rate, 15-year contribution and cap cases pass | Route render only | NOT TESTED | PARTIALLY VERIFIED |
| NPS Calculator | Projected SIP corpus split 40% annuity; expected corpus ₹12,000 at zero return for ₹1,000/mo, 1y Actual: Actual ₹12,000; 40/60 split and 6% annuity assumption checked | Selected age/zero rate case; age and annuity limits incomplete | Route render only | NOT TESTED | PARTIALLY VERIFIED |
| EPF Calculator | Employee 12% + employer EPF after EPS diversion; annual interest credit. ₹55k/mo, 8.25%, 12y, 8% salary growth Actual: EPF ₹4,358,860.40; employer EPS separate ₹179,928 under assumptions | Cap/split and monthly-balance interest case pass; member-specific rules remain out of scope | EPS shown separately; salary control update/reset checked | Tested | PARTIALLY VERIFIED |
| Retirement Planner | Inflation-adjusted expenses; 25-year real spending target; expected corpus ₹76,427,464.51 and SIP ₹17,581.73 for defaults Actual: Actual matches within ₹0.01 | Selected default case only; rate/age edge matrix outstanding | Route render only | NOT TESTED | PARTIALLY VERIFIED |
| CAGR Calculator | CAGR formula; expected 10% for 100 to 121 over 2 years Actual: Actual 10% | Positive start/end case; zero/negative and time edges outstanding | Route render only | NOT TESTED | PARTIALLY VERIFIED |
| XIRR Calculator | Irregular cash-flow NPV using 365-day year; expected 7.19147006% for default flows Actual: Actual matches within 0.00000001 percentage point | Convergent and non-convergent cases pass; date/order/multiple-root edges outstanding | Route render only | NOT TESTED | PARTIALLY VERIFIED |
| Income Tax (India) | Partial: 4 boundary cases | Partial: zero/rebate/surcharge boundaries | Render smoke only | NOT TESTED | PARTIALLY VERIFIED |
| GST Calculator | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| HRA Exemption | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| TDS Estimator | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Capital Gains Tax | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Salary Tax Check | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Professional Tax | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| CTC to In-Hand | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Salary Breakup | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Salary Hike | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Bonus Estimator | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Gratuity Calculator | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Leave Encashment | Unit cases pass | Invalid and zero cases pass | Result interaction pass | NOT TESTED | PARTIALLY VERIFIED |
| Overtime Pay | Unit cases pass | Invalid and zero cases pass | Render smoke only | NOT TESTED | PARTIALLY VERIFIED |
| Hourly Salary | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Freelance Income | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Compound Interest | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Simple Interest | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Inflation Calculator | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Emergency Fund | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Goal Savings | Unit cases pass | Invalid and zero cases pass | Result interaction pass | NOT TESTED | PARTIALLY VERIFIED |
| Net Worth | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Rental Yield | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Stamp Duty & Reg. | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Rent vs Buy | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Down Payment Plan | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Profit & Loss | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Break-Even | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Working Capital | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Currency Converter | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| ROI Calculator | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Stock Average | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |
| Brokerage Estimator | NOT TESTED | NOT TESTED | Render smoke only | NOT TESTED | NOT TESTED |

Independent calculation-module tests are separate from complete UI verification. The 62 route tests remain render smoke tests only.

### Independently calculated reference cases

These are actual formula regression cases currently present in the suite. Difference is actual minus expected; tolerance is the test assertion tolerance. A passing row validates only the listed case, not every input or UI control for its calculator.

| Calculator case | Inputs | Expected | Actual | Difference / tolerance | Result |
|---|---|---:|---:|---:|---|
| STP, zero returns | Corpus ₹12,000; ₹1,000 monthly transfer; 1 year; both rates 0% | Transferred ₹12,000; destination ₹12,000; source ₹0 | Same | 0 / exact | PASS |
| PPF, selected fixed-rate projection | ₹1,000/month; 7.1%; 15 years | ₹315,567.94 | ₹315,567.94 | <₹0.01 / ₹0.01 | PASS (model assumption) |
| RD, quarterly-equivalent yield | ₹1,000/month; 6.7%; 5 years | ₹71,365.83 | ₹71,365.83 | <₹0.01 / ₹0.01 | PASS (model assumption) |
| Sukanya Samriddhi, 15-year contributions | ₹1,000/month; 8.2%; maturity at 21 years | ₹554,611.83 | ₹554,611.83 | <₹0.01 / ₹0.01 | PASS (model assumption) |
| Goal savings, zero return | Target ₹120,000; existing ₹0; 1 year; 0% return | ₹10,000/month | ₹10,000/month | ₹0 / exact | PASS |
| Leave encashment | Monthly Basic+DA ₹60,000; 10 unused days; divisor 30 | ₹20,000 | ₹20,000 | ₹0 / exact | PASS |
| Overtime pay | Monthly Basic+DA ₹20,800; 10 hours; 1.5x; 208 hours/month | ₹1,500 | ₹1,500 | ₹0 / exact | PASS |
| New-regime rebate boundary | Gross salary ₹1,275,100; ₹75,000 standard deduction; FY 2025–26 | ₹104 tax incl. 4% cess after marginal relief | ₹104 | <₹0.000001 / 0.000001 | PASS (simplified scope) |

Other suite cases are broader invariants or partial assertions rather than independently sourced end-to-end expected results. They do not upgrade additional calculator rows to PASS.

## 3. Website Feature Test Results

| Feature | Test Result | Issues |
|---|---|---|
| Navigation | Partial pass | Sidebar navigation and route rendering are exercised. Back/forward, refresh restoration, and unknown-route behavior are not browser-tested. Footer links remain removed per the earlier request. |
| Search | Partial pass | Search interaction is tested in the app test; filter edge cases and all result destinations are not covered. |
| Favorites | Partial pass | Favorite persistence is tested. Duplicate, corrupt-storage, delete, and clear flows are not covered. |
| History | Partial pass | History save is tested. Reopen, edit, delete, clear, and reload persistence are not covered. |
| Calculator Reset | Partial pass | Reset now restores all input state; one edited home-loan rate case is asserted. Every calculator-specific control has not been individually clicked and checked. |
| Comparison Studio | Not tested | Scenario controls and comparison output not exercised. |
| PDF Export | PARTIALLY VERIFIED | A PDF is generated and parsed with PDF.js; extracted text includes the report title, summary, input and table columns. It was not opened in a desktop PDF reader or visually compared. |
| Excel Export | PARTIALLY VERIFIED | Workbook is generated with a small OOXML/ZIP writer and reopened with ExcelJS; title, summary and table cells are checked. It was not opened in desktop Excel/LibreOffice. |
| CSV Export | Partial pass | Generated CSV is checked for report data, quotes, multiline fields, and formula-injection prefixing. Browser download behavior is not exercised. |
| Financial Guides | Not tested | Search, bookmarks, guide navigation, and related links not exercised. |
| Contact Form | Validation behavior inspected, not automated | It explicitly reports that online submission is unavailable. No message is sent. |
| Dark Mode | Partial pass | Theme toggle is exercised. Contrast and reload persistence are not verified. |
| Mobile Layout | Not tested | No real browser viewport runs performed at desktop, tablet, or mobile sizes. |
| Direct routes | Partial pass | All 62 calculator routes smoke-render in the test environment. Browser refresh, guide details, history navigation, and unknown paths were not exhaustively exercised. |

## 4. Bugs Found and Fixed

| Description | Affected file | Root cause | Fix | Retest |
|---|---|---|---|---|
| Existing navigation test looked for Contact in the footer after the footer links had been removed per user request. | `src/AppNavigation.test.jsx` | Test expectation no longer matched the requested footer behavior. | Test now verifies footer links are absent and opens Contact from the sidebar. | Pass. |
| The calculator registry was inaccessible to test code, preventing a data-driven route smoke test for every registered calculator. | `src/App.jsx`, `src/AppNavigation.test.jsx` | Registry was module-private. | Exported `CALCULATORS` and added a route smoke test for each registered item. | Pass: all 62 routes render without NaN/Infinity/undefined text. |
| Goal savings, STP, leave encashment, overtime, PPF, SSY, and RD had no distinct product models. | `src/calculations/products.js`, `src/App.jsx` | Shared or absent generic behavior did not represent each product's rules. | Added separate functions and corresponding inputs/results; PPF and SSY enforce contribution limits and deposit periods; RD uses quarterly-equivalent yield. | Targeted formula and invalid-input unit cases pass; these are partial coverage, not full calculator certification. |
| Income tax omitted rebate marginal relief, progressive surcharge handling, and an explicit year model. | `src/App.jsx` | Simplified slabs were applied without versioned rules and key tax layers. | Added FY 2025–26 and Tax Year 2026–27 rule entries, surcharge tiers/cap, cess, rebate/marginal relief, old-regime schedule, and visible assumptions. | Four selected boundary assertions pass. Tax specialist review and taxpayer-category coverage remain outstanding. |
| XIRR could expose a result without confirming numerical convergence. | `src/App.jsx` | Solver accepted residual error too loosely. | Unconverged solutions now return an explicit error. | Covered by the current app regression suite; full date/flow edge matrix remains outstanding. |
| Export buttons did not produce inspectable Excel/PDF data and CSV content was not verified. | `src/financialExports.js`, `src/App.jsx` | Missing shared structured export generation and lazy dependency loading. | Added CSV, ExcelJS, and jsPDF generation and calculator export controls. | Automated CSV checks and Excel read-back pass; PDF blob generation passes. No desktop-reader inspection performed. |
| Initial bundle and dependencies included unnecessary eager code and unused libraries. | `src/App.jsx`, `src/FinancialChart.jsx`, `src/financialExports.js`, `package.json` | Guides/legal pages and charts were eager; ExcelJS was shipped in a large export chunk. | Added lazy page/chart loading and a compact lazy OOXML writer using `fflate`; ExcelJS is retained as a development-only reader. Removed unused `date-fns`/`papaparse` and overrode vulnerable ExcelJS transitive packages. | Production build passes with no >500 kB chunk; npm audit reports zero vulnerabilities. |
| Calculator Reset restored only the loan amount, rate and SIP amount, leaving other edited values unchanged. | `src/App.jsx`, `src/AppNavigation.test.jsx` | Reset handler updated only three state variables. | Reset now restores every calculator input, date flow, dropdown and schedule tab to the active calculator's defaults. | Home-loan edited-rate reset regression passes. Other controls are restored by the same handler but have not each had dedicated UI assertions. |
| Balance Transfer and Refinancing displayed a standard EMI result without comparing old and new financing costs. | `src/App.jsx` | Both registry IDs shared the generic loan EMI branch and lacked a new-rate input. | Added separate same-term transfer and new-term refinance comparisons with fees, current/new EMIs, interest, total cost, result rows and new controls. | Independent cost fixtures and component control/reset tests pass. Lender-specific charges and time-value discounting are outside this estimate. |
| Part Payment treated the one-time payment as three repeated annual lump sums. | `src/App.jsx` | It reused the annual prepayment parameter with an arbitrary `× 3`. | Added a separate installment-timed one-time principal reduction model and payment-month input. | Independent amortization fixture and component control/reset tests pass. |
| Loan helpers silently coerced invalid negative, empty or invalid-tenure values into zero or a one-month term; EMI formula could overflow at high rates. | `src/App.jsx` | `Math.max`/fallback coercion and direct power-form EMI expression. | Added finite/nonnegative/whole-month guards and a stable annuity denominator. | Invalid-input rejection, zero/decimal/extreme fixtures and UI range boundaries pass. |
| EPF projection included the employer EPS share in the EPF balance and compounded interest monthly. | `src/App.jsx`, `src/calculations/applicationEngine.test.js`, `src/calculations/investments.test.jsx` | The projection added all employer contribution to EPF and used monthly compounding despite annual crediting. | Routes an assumed 8.33% employer EPS contribution (₹15,000 monthly pensionable wage cap) separately and computes annual credit from monthly running balances. | Independent arithmetic case and EPF control/update/reset UI case pass; special member options remain outside scope. |

## 5. Remaining Issues

- **High impact, calculation coverage:** see the individual 62-row matrix above. Only selected calculators have formula regression cases; every other `Not verified` row requires actual formula derivation, input/edge validation, result/chart/table verification, and UI assertions. Route rendering is not calculation verification.
- **Tax scope and sources:** the app now versions FY 2025–26 and Tax Year 2026–27 entries and models a simplified resident individual under 60 with salary income. The 2026–27 new-regime slabs, ₹75,000 standard deduction, ₹60,000 rebate/marginal relief, surcharge and cess are grounded in the [official Budget Memorandum](https://www.indiabudget.gov.in/doc/memo.pdf) and [Income-tax Act 2025, section 19](https://wmstatic-prd.incometax.gov.in/web/guest/w/section-19-199). The selected PPF and SSY reference rates are 7.1% and 8.2% respectively per [India Post savings rates](https://www.indiapost.gov.in/banking-services/savings₹card_title=Public+Provident+Fund). Rates are inputs/estimates and may change by quarter. Applicability rules, taxpayer categories, special-rate income, exemptions/deductions, and full statutory reconciliation have not been independently verified; do not treat the calculator as tax advice or a filed-return computation.
- **High impact, financial model assumptions:** tax calculations omit taxpayer category/residency/age and several statutory nuances; the TDS and capital-gains entries share a simple percentage calculation. These should be treated as rough, incomplete estimates.
- **High impact, calculator behavior:** salary-breakup, bonus, freelance, TDS and capital-gains still include generic or simplified paths. Further shared handlers need a calculator-by-calculator financial rule review, especially EPF, FD, SIP/Step-up SIP, SWP, eligibility/affordability, gratuity, GST, brokerage/demat, and Rent vs Buy.
- **Currency:** converter uses bundled reference rates or manual input; no live-rate API, cache age, or network failure path was verified. Bundled rates must not be presented as live.
- **Contact:** no configured support endpoint; form correctly discloses that messages are not sent.
- **Routing:** unknown paths resolve to Overview; no 404 page. Refresh behavior was not browser-tested.
- **Exports:** automated generation checks exist. CSV/Excel values are asserted; PDF is checked as a generated blob but has not been opened in an external reader. Browser download and representative production calculator value reconciliation remain unverified.
- **Storage:** localStorage data is parsed with limited shape checking and writes are not guarded against storage exceptions. Corrupt values can cause invalid state; quota/security errors may escape effects.
- **UI and responsive behavior:** no desktop/tablet/mobile browser visual test was performed.
- **Build warning:** production build succeeds with no chunk over the 500 kB warning threshold. The main application chunk is 372.60 kB and the lazy chart chunk is 491.20 kB. ExcelJS is now a development-only test reader; runtime XLSX generation uses the small `fflate` dependency and no ExcelJS chunk ships.
- **Browser/device testing:** no browser automation tool/runtime is available in this environment. Widths 1440, 1280, 768, 390 and 320 px, horizontal overflow, real refresh/back/forward, and calculator state restoration are **NOT TESTED**.

## 6. Final Test Summary

- Automated tests executed: 161.
- Tests passed: 161.
- Tests failed: 0.
- Tests blocked: 0 in the executed suite.
- Calculator route smoke tests: 62 passed.
- Formula and product-focused cases include selected EMI/amortization/prepayment, flat-vs-reducing, eligibility, SIP/lumpsum/SWP/RD/NPS/CAGR/GST/HRA and new product cases. They do not cover every registered calculator.
- Export tests: CSV content/escaping, Excel workbook read-back, and PDF.js parsed text-content checks pass.
- Critical fixes include selected dedicated financial models, tax rule versioning and layers, XIRR convergence reporting, structured exports, route/chunk lazy loading, and production dependency advisories.
- Remaining critical issues: 62-calculator formula/input/UI coverage is incomplete; full statutory tax applicability, browser/device tests, and representative export-to-calculator reconciliation remain incomplete.
- Production build: passed with no >500 kB chunk warning. `npm audit`: zero vulnerabilities.
- **Audit status: incomplete.** The requested exhaustive input, control, edge-case, export-file, browser, and device testing has not been performed. This project is not marked fully verified.

## 7. Phase 3 Status Totals (superseded by Phase 4 below)

- Calculator entries: 62.
- PASS: 0 (none has complete formula, validation, UI, and export verification).
- FAIL: 0 (no completed calculator verification yielded a confirmed failed result; this does not mean untested formulas are correct).
- PARTIALLY VERIFIED: 8 at the end of Phase 3.
- NOT TESTED: 54 at the end of Phase 3.
- BLOCKED: 0 calculator formula cases. Browser/responsive coverage is unavailable and recorded as NOT TESTED.
- Bugs fixed in this phase: Reset now restores all input state; replaced the runtime ExcelJS bundle with a compact OOXML writer while retaining ExcelJS as a test-only reader; added PDF.js text extraction assertions for generated PDF contents.
- Remaining critical work: derive and independently verify each of the 62 calculators and every input/control; correct generic shared handlers and product assumptions; test actual reset/clear/compare/history/favorite/navigation behavior; inspect downloaded files in desktop readers; run the five requested browser widths and history/refresh flows when automation is available; verify tax applicability by taxpayer/special-income category and statutory deductions; validate all charts/tables and rounding against independent expected values.




## 8. Phase 4 Category Results: Loans

- Registered loan calculators: 15.
- Individually covered this phase: 15 (8 reducing-balance loan routes and 7 other loan tools).
- PASS: 0; FAIL: 0; PARTIALLY VERIFIED: 15; NOT TESTED: 0; BLOCKED: 0. They remain partial because complete per-control boundary tests and all invalid-input/display paths are not yet checked.
- Standard EMI assumptions: nominal annual rate divided by 12, fixed monthly payment in arrears, monthly reducing balance, no fees embedded in EMI. Fees are added separately to total costs. Education grace periods, balloon payments, insurance/taxes and lender-specific rounding are outside these standard models.
- Independent reference values and application outputs (currency results rounded for display; tolerance ₹0.01 unless rate noted):

| Calculator | Inputs | Expected | Actual | Difference/tolerance |
|---|---|---:|---:|---:|
| Personal Loan EMI | ₹1,200,000; 10.5%; 60 months | ₹25,792.68 | ₹25,792.68 | <₹0.01 |
| Home Loan EMI | ₹5,000,000; 8.5%; 240 months | ₹43,391.16 | ₹43,391.16 | <₹0.01 |
| Car Loan EMI | ₹900,000; 9.2%; 60 months | ₹18,770.00 | ₹18,770.00 | <₹0.01 |
| Bike Loan EMI | ₹1,200,000; 10.5%; 60 months | ₹25,792.68 | ₹25,792.68 | <₹0.01 |
| Education Loan | ₹1,200,000; 10.5%; 60 months | ₹25,792.68 | ₹25,792.68 | <₹0.01 |
| Gold Loan EMI | ₹1,200,000; 10.5%; 60 months | ₹25,792.68 | ₹25,792.68 | <₹0.01 |
| Business Loan EMI | ₹1,200,000; 10.5%; 60 months | ₹25,792.68 | ₹25,792.68 | <₹0.01 |
| Mortgage Calculator | ₹1,200,000; 10.5%; 60 months | ₹25,792.68 | ₹25,792.68 | <₹0.01 |
| Loan Eligibility | ₹120,000 income; ₹10,000 other EMI; 10%; 20y; 50% FOIR | ₹5,181,230.93 | ₹5,181,230.93 | <₹0.01 |
| Loan Prepayment | ₹1.2m; 10.5%; 60m; ₹5,000 extra monthly; no fee | ₹73,584.03 net saved; 48 months | ₹73,584.03; 48 months | <₹0.01 |
| Balance Transfer | ₹1.2m outstanding; 10.5% to 8.5%; 60m; ₹5,000 fee | ₹65,370.57 saved | ₹65,370.57 | <₹0.01 |
| Loan Refinancing | ₹1.2m outstanding; 10.5% to 9.5%; 60m to 60m; ₹5,000 fee | ₹30,426.81 saved | ₹30,426.81 | <₹0.01 |
| Part Payment | ₹1.2m; 10.5%; 60m; ₹100,000 after month 12 | ₹48,760.27 interest saved; 55 months | ₹48,760.27; 55 months | <₹0.01 |
| Reverse EMI | ₹25,000 target; 10.5%; 60m | ₹1,163,120.68 principal | ₹1,163,120.68 | <₹0.01 |
| Flat vs Reducing | ₹1.2m; 10.5% flat; 60m | ₹30,500 flat EMI; 18.04270883% reducing APR | Same | <₹0.01 / <0.00000001 percentage point |

- Validation: all 8 standard EMI routes were individually rendered against route-specific independently derived results, changed principal, checked result update and reset. Zero interest, decimal rate, large principal/rate/tenure and the displayed slider minimum/maximum were tested. Direct helper validation now rejects blank/negative rates/principals and non-positive/non-integer months. Browser entry cannot input negative/blank values because these loan inputs use bounded range controls. Other loan tools received selected formula/control/reset cases; not every slider endpoint and malformed-history path was tested.
- Bugs fixed: Balance Transfer and Refinancing now compare current and new loan total costs with fees, with separate rates and (for refinancing) terms. Part Payment now models a single dated payment after a selected installment instead of three annual repeat payments. EMI uses a stable annuity expression and rejects invalid direct loan inputs.
- Remaining: inspect every loan chart/table/export output; test all loan-specific slider minima/maxima and zero/decimal/very-high values, calculator state restore, malformed history values and every control in a real browser. Estimates omit lender-specific fees, reset fees, tax effects and time-value discounting in transfer/refinance comparisons.
- Suite: 161/161 passed after the current Loans and selected Investments changes. Production build passed; largest chunk is 491.20 kB. `npm audit` reports zero vulnerabilities.

## 9. Phase 4 Category Results: Investments

- Registered investment calculators: 14.
- Individually formula-checked in this category: 14.
- PASS: 0; FAIL: 0; PARTIALLY VERIFIED: 14; NOT TESTED: 0; BLOCKED: 0. All remain partial because complete route-specific validation, interactive-control, reset, formatting and export checks are not complete.
- Expected and actual values are recorded per calculator in `FINWISE_VERIFICATION_TRACKER.md`. Formula cases cover SIP, Step-Up SIP, Lumpsum, SWP, STP, PPF, FD, RD, Sukanya Samriddhi, NPS, EPF, retirement, CAGR and XIRR.
- EPF fix: the former function credited the full employer 12% to EPF and compounded monthly. It now routes an assumed 8.33% employer EPS contribution (pensionable wage capped at ₹15,000/month) out of the EPF corpus and credits annual interest from month-by-month balances. The UI reports employer EPS separately. This estimate does not compute government EPS contributions, pension eligibility, higher-wage options, or member-specific rules. Official references: [EPFO contribution rates](https://pmvbry-cdn.epfindia.gov.in/wp-content/uploads/2025/08/Annual_Report_2023-24.pdf#page=83), [EPF Scheme paragraph 60](https://eproceedings.epfindia.gov.in/uploads/judgement/279930000192025-1.pdf#page=3).
- Other assumptions: SIP deposits are credited at the start of each month; STP transfer is made after monthly source/destination growth; FD uses quarterly compounding; RD uses a monthly equivalent derived from quarterly compounding; PPF/SSY use selected fixed rates and simplified contribution timing; NPS assumes 40% annuity and 6% annuity yield; retirement uses 25 years of post-retirement spending. These are estimates, not guaranteed returns or complete scheme projections.
- UI tested in this category: EPF salary control and Reset, and STP product controls/results. PPF, RD and Sukanya have formula tests plus route-render smoke only; the other investment pages still need individual output/update/reset UI assertions.
- Remaining: verify all 14 routes' controls and boundaries, actual table/chart rows and exports, negative/empty/date cases, rate/version choices, and restore/history state. XIRR needs broader date and multiple-root fixtures.
- Suite: 161/161 passing after current changes. Production build passed; largest chunk is 491.20 kB. `npm audit` reports zero vulnerabilities.

## 10. Phase 4 Totals (before tax verification)

- PASS: 0; FAIL: 0; PARTIALLY VERIFIED: 33 (15 Loans, 14 Investments, 4 earlier partial calculators); NOT TESTED: 29; BLOCKED: 0 calculator rows.
- The audit is incomplete. Remaining categories are Taxes, Salary, Savings, Property, Business, Currency, Advanced and Comparison Studio, plus outstanding UI/export/browser verification on partial calculators.


## 11. Phase 5 Category Results: Taxes

- Registry inspection found **7 tax calculators**: Income Tax (including Old vs New comparison), GST, HRA, TDS, Capital Gains Tax, Salary Tax Check, and Professional Tax. No separate Old-vs-New route is registered; Salary Tax Check shares the Income Tax calculation engine.
- Individually reviewed: 7. PASS: 0; FAIL: 0; PARTIALLY VERIFIED: 7; NOT TESTED: 0; BLOCKED: 0. They remain partial because each tool lacks some required statutory inputs and/or complete route-level validation, result formatting, reset and interaction checks. Details are in rows 30?36 of `FINWISE_VERIFICATION_TRACKER.md`.
- Category scope: there are no registered income tax return, separate regime-comparison, tax-deduction, or jurisdiction-specific PT routes beyond these seven.

### Tax law source review (India, checked 23 December 2026)

- **Act/year transition:** the Income-tax Act, 2025 commenced 1 April 2026. The department states that Tax Year 2026?27 is the FY beginning 1 April 2026, while returns/assessments for income through FY 2025?26 remain under the 1961 Act/AY framework. See [Income Tax Department: objective and scope of the new Act](https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/objective-and-scope-new-act) and [tax payment year guidance](https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/General%20Questions-faqs).
- **Income tax slabs and layers:** for Tax Year 2026?27, section 202 rates are nil up to ?4L, then 5%, 10%, 15%, 20%, 25%, and 30% across successive ?4L bands. The reviewed model uses ?75k new-regime salary standard deduction, ?50k old-regime salary standard deduction, up to ?60k new-regime rebate through ?12L taxable income with marginal relief above it, old-regime ?12.5k rebate through ?5L taxable income, surcharge tiers/marginal relief, a 25% new-regime surcharge cap, and 4% cess. Sources: [official Budget Memorandum, rates and surcharge/cess](https://www.indiabudget.gov.in/doc/memo.pdf), [section 202](https://wmstatic-prd.incometax.gov.in/web/guest/w/section-202-78), [section 156 rebate](https://www.incometaxindia.gov.in/documents/20117/43006/Income-tax-Act-2025_2026_2026-08-25_10-41-45_a1d3cd_en.pdf/b6240d88-c54c-d2b6-04ee-5703d0bcde4f#page=195), and [section 19 standard deduction](https://wmstatic-prd.incometax.gov.in/web/guest/w/section-19-199). The income-tax and Salary Tax routes remain simplified salary-only scenarios, not complete tax computations. Old-regime age-specific basic exemptions and detailed deductions/exemptions are absent. Statutory rounding to the nearest ?10 has not been implemented or verified.
- **HRA:** Income Tax Department confirms HRA exemption belongs to the old regime and uses the lowest-of calculation; the 50% allowance is limited to Mumbai, Kolkata, Delhi and Chennai, while other cities use 40%. Sources: [department HRA FAQ](https://wmstatic-prd.incometax.gov.in/web/guest/w/what-is-the-taxability-of-house-rent-allowance-hra-) and [AY 2026?27 return validation rules](https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-05/CBDT__e-Filing_ITR%202_Validation%20Rules_AY%202026-27_V1.0.pdf#page=40). HRA route does not restrict the exemption to the old-regime taxable-income calculation and omits qualifying salary components/period detail; partial only.
- **TDS:** Income Tax Department says FY/TY transition changes the governing Act and that section 392 covers salary withholding while section 393 covers specified other payments from 1 April 2026. See [TDS compliance](https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/tds-compliance?mobile-app=1) and [tax payments FAQ](https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/tax-payments-faq). The project has no section/payee/residency/threshold/period input, so its rate slider is only an arithmetic estimator; statutory TDS applicability/rates are not verified.
- **Capital gains:** [Income-tax Act 2025 section 72](https://wmstatic-prd.incometax.gov.in/web/guest/w/section-72-123) establishes computation from consideration less transfer expenses and acquisition/improvement costs. Rates differ by asset and holding/special provision; for example, [section 198](https://wmstatic-prd.incometax.gov.in/web/guest/w/section-198-76) provides a special listed-equity LTCG rule. The route takes only a purported gain amount and manual rate, without asset class, holding dates, cost, exemption or relief fields; capital-gains law compliance is not verified.
- **GST:** [CBIC rates by goods/services classification](https://cbic-gst.gov.in/hindi/gst-goods-services-rates.html) is classification based. The [56th Council recommendations](https://gstcouncil.gov.in/sites/default/files/2025-09/press_release_press_information_bureau_0.pdf) introduced broad 5%, 18% and selected 40% rates effective mainly 22 September 2025; these are not universal rates. The official [57th meeting release, 8 October 2026](https://www.gstcouncil.gov.in/sites/default/files/2026-10/press_release.pdf) covers process reforms/clarifications and does not announce a replacement general rate schedule. [CGST Act section 15 guidance](https://cbic-gst.gov.in/pdf/new-faq-on-gst-second-edition.pdf#page=61) allows qualifying pre-supply invoice discounts to reduce value. The GST calculator now explicitly handles inclusive/exclusive, a simple percent discount, intra/inter-state tax split, and example rates 0%, 5%, 18%, 40%, but does not determine HSN/SAC classification, exemptions, reverse charge, cess, place-of-supply exceptions, or all legal valuation cases.
- **Professional tax:** the route hardcodes ?200/month and has no state or category field. No nationwide flat liability can be inferred; this is now recorded as an illustrative fixed estimate only. State-specific PT remains unverified and is not presented as a statutory conclusion.

### Independent cases and fixes

- Income tax: independent progressive-slab cases cover nil/zero, rebate threshold and marginal relief, slab crossings through ?28.75L gross, old-regime deduction/rebate, negative and decimal inputs, year selector parity, and prior high-surcharge fixtures. All added expectations match the app to ?0.02 or better. Tax figures use exact modeled annual amounts; no statutory nearest-?10 claim is made.
- GST: independent fixtures cover ?1,000 exclusive at 18% with 10% discount (?900 taxable base, ?162 GST, ?81 CGST and ?81 SGST, ?1,062 total), ?1,180 inclusive at 18% inter-state (?1,000 base and ?180 IGST), 0%, decimal rate, negative input and discount upper bound. Tolerance is ?0.000001.
- HRA: independent metro/non-metro lowest-of and no-rent cases pass. TDS/Capital Gains arithmetic was reviewed as generic amount ? entered rate; no statutory expected outputs are asserted because the routes omit required rule dimensions. Professional Tax ?2,400 is recorded as code output only, not a law-verified amount.
- Fixed GST defect: results previously exposed CGST/SGST and IGST simultaneously. Supply type now chooses one treatment, discount-before-tax is included, old blanket preset values were replaced with sample 0/5/18/40 rates, and the UI warns users to confirm the HSN/SAC classification. HRA checkbox now names the four qualifying cities; TDS/capital-gains amount labels now explain their estimate inputs.
- Automated suite after tax additions: **179/179 passed across 8 test files**. GST intra/inter, inclusive/exclusive, mode/supply selection and reset have component interaction tests. Real browser visuals/responsive checks were not performed.

### Phase 5 totals

- Registered tax calculators: 7; individually reviewed: 7.
- PASS: 0; FAIL: 0; PARTIALLY VERIFIED: 7; NOT TESTED: 0; BLOCKED: 0.
- Across all registered calculators: PASS 0; FAIL 0; PARTIALLY VERIFIED 39; NOT TESTED 23; BLOCKED 0. Overall audit remains incomplete.
- Bugs fixed: GST tax components previously showed incompatible intra-/inter-state taxes together; discount handling absent; stale generic rate presets; HRA city label overgeneralized; TDS/capital-gain input labels overstated statutory meaning.
- Production build passed after Phase 5 changes. Largest chunk is the lazy chart at 491.20 kB; main application chunk is 373.67 kB. Browser/responsive and tax specialist review remain unperformed.


## 12. Phase 6 Category Results: Salary and Income

- Registry inspection found **9 salary calculators**: CTC to In-Hand, Salary Breakup, Salary Hike, Bonus Estimator, Gratuity Calculator, Leave Encashment, Overtime Pay, Hourly Salary, and Freelance Income. All nine were individually reviewed. PASS: 0; FAIL: 0; PARTIALLY VERIFIED: 9; NOT TESTED: 0. All remain partial because real browser coverage, employer-specific structures and statutory case breadth are incomplete. See tracker rows 37?45.
- The calculator workspace updates results reactively when an input changes; no separate Calculate button exists on these routes. Component tests check changed values and reset. This is automated jsdom/component evidence, not browser/device verification.

### Independent salary fixtures

Expected values below were calculated from arithmetic/formulas independently of the app helpers. Currency tolerance is INR0.02 except where displayed as INR0.01.

| Calculator | Assumption/input | Expected result | Application result |
|---|---|---:|---:|
| CTC to In-Hand | INR1,200,000 CTC; Basic 40% gross; HRA 40% Basic; employer PF 12% capped INR1,800/mo; gratuity accrual 15/26 wage / 12; employee PF same cap; PT INR200/mo; app new-regime tax on modeled salary | Gross cash INR1,156,166.04; Basic INR462,466.42; HRA INR184,986.57; special INR508,713.06; employer PF INR21,600 (EPF INR6,606 + EPS INR14,994); gratuity CTC accrual INR22,233.96; employee PF INR21,600; tax INR0; annual take-home INR1,132,166.04 / INR94,347.17 monthly | Matches helper output within INR0.02 |
| Salary Breakup | Same INR1.2m illustrative CTC | Gross cash and components as above, before employee deductions/tax | Matches helper output within INR0.02 |
| Salary Hike | INR1.8m annual; 15% | Increase INR270,000; revised INR2,070,000/year; INR172,500/month | Matches exactly |
| Salary Hike fixed | INR1.8m annual; fixed INR125,000 | Revised INR1,925,000/year; INR160,416.67/month | Matches within INR0.01 |
| Bonus | INR1.8m base; 12.5% or fixed INR87,500 | INR225,000 or INR87,500 gross bonus | Matches exactly |
| Gratuity | Monthly wage INR45,000; 5 completed years; regular employee assumption | INR129,807.69; 4 years yields INR0; fixed-term one-year assumption yields INR25,961.54; cap case returns INR2m | Matches within INR0.01 |
| Leave Encashment | Monthly Basic+DA INR60,000; 12 days; divisor 30 | INR24,000 payout; INR2,000/day | Matches exactly |
| Overtime | Monthly wage INR41,600; assumed 208 monthly work hours; 7.5 hours at 2x | INR3,000 | Matches exactly |
| Hourly Salary | INR1.56m/year; 36 hours/week; 48 weeks/year | INR902.78/hour; INR7,222.22 per 8-hour day; INR130,000/month | Matches within INR0.01 |
| Freelance Income | INR2.4m billings; INR600k expenses | INR1.8m/year, INR150k/month before tax | Matches exactly; loss case is also covered |

### Rules and assumptions checked

- **Gratuity:** The Code on Social Security, 2020 became effective on 21 November 2025 for the listed provisions, including section 53. Ministry FAQs say gratuity uses the Code?s section 2(88) wage definition, regular employee eligibility generally requires five years, fixed-term employees qualify after one year, and the current maximum is INR20 lakh. Sources: [Gazette commencement notification](https://egazette.gov.in/WriteReadData/2025/267882.pdf#page=2), [Ministry of Labour FAQs, current wage definition / INR20 lakh cap](https://www.labour.gov.in/static/uploads/2026/11/da640b1558a315e81e22ce5ac12f463f.pdf#page=26), and [fixed-term / wage components FAQ](https://www.labour.gov.in/static/uploads/2026/11/da640b1558a315e81e22ce5ac12f463f.pdf#page=21). The route now accepts a wage-base input and employment type, applies 15/26 and the current INR20 lakh ceiling. It is still an estimate: qualifying establishment, wage definitions, death/disability exceptions, service rounding/continuity and better employer awards/contracts need case-specific treatment. The route only takes whole completed years; it does not infer partial-year rounding.
- **Gratuity tax treatment:** Exemption depends on employee/employer category; CBDT AY 2026?27 validation records up to INR20 lakh for ?Others? and INR25 lakh for central/state government categories. See [CBDT ITR-3 validation rules](https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-06/CBDT_e-filing_ITR-3_Validation%20Rules_V1.0_AY%2026-27.pdf#page=14). The calculator reports a gratuity amount and does not calculate tax exemption or taxable balance.
- **Leave encashment:** The route estimates employer-policy payout as monthly Basic+DA / 30 ? unused days. It does not treat the payout as statutory universal entitlement. Tax exemption depends on employment category and conditions; it is not modeled. CBDT validation for AY 2026?27 records the non-government ceiling of INR25 lakh under section 10(10AA) in [the official validation rules](https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-06/CBDT_e-filing_ITR-3_Validation%20Rules_V1.0_AY%2026-27.pdf#page=14).
- **Overtime:** Section 14 of the [Code on Wages, 2019](https://www.labour.gov.in/static/uploads/2025/06/c328da14bbb15fc4ad571dc33e7a4ab3.pdf?v=20260922154632#page=8) provides overtime of at least twice normal rate for employees within its specified coverage. The UI default is now 2x and allows other user-entered multipliers, but applicability and the correct wage/hour basis are not determined. The 208 monthly work-hour divisor is an explicit model assumption.
- **CTC / take-home:** The app now distinguishes gross cash salary from CTC and deducts assumed employer PF and gratuity accrual before computing gross cash salary. Employee PF, assumed PT and estimated income tax are then deducted to estimate take-home. The illustrative split uses Basic=40% of gross cash pay, HRA=40% Basic, special allowance as residual, PF=12% capped at INR1,800/month, EPS=8.33% up to INR15,000/month pensionable wage, and PT=INR200/month. This is not a recommended or universal compensation structure; the estimates do not establish PF membership/actual wage base, employer policy, state PT liability, HRA eligibility or final tax withholding.
- **Bonus, salary hike, freelance and hourly income:** Bonus supports percentage or fixed gross bonus and excludes payroll tax. Salary hike supports percentage and fixed annual increases. Freelance is annual billings less expenses before tax/GST and can show a loss. Hourly salary divides annual pay by configurable hours/week ? work weeks/year. They do not claim statutory tax or bonus-law calculations.

### Bugs fixed and tests

- Bonus and Freelance had incorrectly shared the CTC net-pay branch; they now have separate gross-bonus and billings-minus-expenses calculations.
- Salary Breakup used to show take-home metrics rather than salary components; it now reports gross cash, Basic, HRA, special allowance, employer PF split into EPF/EPS, and gratuity accrual.
- Salary Hike was percentage-only; added fixed annual increase mode. Bonus now also supports fixed gross and percentage modes.
- Hourly Salary had hardcoded 40 hours/week and 52 weeks/year; these assumptions are now explicit inputs. Overtime multiplier is an input with 2x default and decimal hours support.
- Gratuity cap and regular/fixed-term eligibility are explicit in the model and UI. Leave encashment and freelance views now say before-tax/policy assumptions.
- Numeric slider fields now enforce their declared min/max on manual entry, preventing negative and over-limit values from entering these calculations.
- Added independent helper regression cases and component route tests for all salary calculator inputs, result updates, mode switches, dropdowns, validation bounds and Reset. Suite: **196/196 tests pass across 8 test files**.
- Browser automation, responsive/device inspection, browser refresh/back/forward, and salary-input persistence/state restoration were not performed. Component Reset behavior is tested. CTC remains an illustrative scenario, tax is the already reviewed simplified engine, and salary component settings require employer/state details for individual accuracy.

### Phase 6 totals

- Salary calculators registered: 9; individually reviewed: 9.
- PASS: 0; FAIL: 0; PARTIALLY VERIFIED: 9; NOT TESTED: 0; BLOCKED: 0.
- Overall: PASS 0; FAIL 0; PARTIALLY VERIFIED 46; NOT TESTED 16; BLOCKED 0. Audit remains incomplete.
- Production build passed after the salary code changes. Main application chunk: 382.26 kB; lazy chart chunk: 491.20 kB; no chunk exceeds 500 kB.


## 13. Phase 7 Category Results: Savings and Personal Finance

- The registry contains **6 Savings calculators**: Compound Interest, Simple Interest, Inflation, Emergency Fund, Goal Savings, and Net Worth. All 6 were individually reviewed. PASS: 0; FAIL: 0; PARTIALLY VERIFIED: 6; NOT TESTED: 0. Tracker evidence is in rows 46 through 51.
- Separate Monthly Budget, Debt-to-Income, Financial Independence, Future Value, and Present Value calculator routes are **not registered**. Compound Interest is a lump-sum FV model, and the reverse Inflation mode discounts a future amount; neither is a separate periodic-payment FV/PV tool.

### Independent reference fixtures

| Calculator | Independent input and expected | Actual result/evidence |
|---|---|---|
| Compound Interest | Quarterly compound: INR100,000 * (1 + 0.06/4)^(4*3) = INR119,561.817146; interest INR19,561.817146 | `calcLumpsum` matches to under INR0.01; annual data contains 3 rows. Zero rate/principal fixtures pass. The route explicitly says quarterly, not multi-frequency. |
| Simple Interest | INR100,000 times 6% times 3 years = INR18,000 interest; maturity INR118,000 | Independent helper fixture matches exactly; zero rate and zero principal pass. |
| Inflation, forward | INR100,000 times 1.06^5 = INR133,822.557760 | Helper fixture matches within INR0.01. |
| Inflation, reverse | INR200,000 / 1.06^5 = INR149,451.634573 in today's rupees | Helper fixture matches within INR0.01; 0% inflation gives INR200,000. |
| Emergency Fund | INR45,000 essential monthly spend times 8 months = INR360,000 target; less INR120,000 current savings = INR240,000 gap; over 12 months = INR20,000/month | UI test checks target, changed result and contribution text; helper checks fully funded and zero-expense cases. Assumes no interest during build. |
| Goal Savings | INR1,000,000 target; INR100,000 existing; 12% nominal annual return, monthly rate 1%; 24 months. Existing FV = INR126,973.464853. Start-of-month annuity-due factor = 27.2431995017; required monthly saving = INR32,045.668318 | Helper matches independent calculation within INR0.01; zero-return one-year reference also passes. Frequency is fixed monthly and contributions are assumed at month start. |
| Net Worth | Defaults: INR500,000 cash + INR2,500,000 investments + INR1,500,000 property = INR4,500,000 assets; INR1,400,000 mortgage/loans + INR50,000 card + INR50,000 other = INR1,500,000 liabilities; net INR3,000,000 | Component test asserts rendered INR3,000,000, changes a category and checks result update, then checks Reset. Table rows and asset composition chart data are supplied. |

- Monetary independent fixture tolerance is INR0.01 unless exact arithmetic is stated. Results use floating-point annual/monthly formulas; display rounds to INR whole units in most KPI cards, while selected calculators show two decimals. No statutory or bank-specific rounding convention is claimed.

### Fixes and assumptions

- Emergency Fund had a hardcoded 6-month target, no user target months, and no monthly funding estimate. It now accepts essential monthly spend, target coverage months, savings on hand, and a build timeline, then calculates target, gap and monthly contribution with no-return assumption.
- Compound Interest registry text claimed multi-frequency support although the route always called the lump-sum model with quarterly frequency. Description/formula now state quarterly, and the result notes no periodic contributions.
- Inflation previously only displayed a forward future cost and an ambiguously labeled derived value. It now offers forward future cost and reverse today's rupees calculation, permits 0% inflation and labels the input by direction.
- Net Worth previously accepted only two aggregate totals and displayed an infinity-like ratio at zero liabilities. It now records categorized cash, investments, property, other assets, mortgage/loans, card debt and other liabilities. Zero liabilities are no longer represented as an infinite ratio in the shared net-worth/working-capital branch.
- Goal Savings uses the existing growth of savings plus start-of-month monthly contributions at annual return / 12. It has no choice of compounding frequency. This assumption is now visible. Simple Interest compounds never; the compound route compounds quarterly.
- Date/time cases (leap years, calendar month ends, actual month lengths, start/end ordering) do not apply to these registered Savings routes: none takes dates. Goal Savings uses a fixed count of monthly periods, not calendar dates. No actual-date calendar behavior is claimed.
- Monthly budget, DTI, financial independence, and separate periodic-contribution Future Value/Present Value are not implemented because no such route exists in the registry.

### UI, tests and remaining work

- Component tests cover Savings route result updates, Inflation mode switch, emergency coverage/build controls, categorized Net Worth inputs, Reset, zero rate/principal, schedule rows, and non-NaN/Infinity display checks. All routes calculate reactively; there is no separate Calculate button. Real browser automation, responsive layouts, chart visual inspection, state restoration after refresh, and calculator-specific history/favorites behavior were not verified.
- Added **15 tests** across `src/calculations/products.test.js` and `src/AppNavigation.test.jsx`, with independent goal, emergency, simple-interest, inflation and quarterly compound fixtures plus component interactions. Empty, negative and oversized numeric-entry checks cover one representative input on each of the six routes.
- Full suite: **211/211 passing across 8 files**. Production build passed. Main app bundle is 387.07 kB; lazy chart bundle is 491.20 kB; no chunk exceeds 500 kB.

### Phase 7 totals

- Registered Savings calculators: 6; individually reviewed: 6.
- PASS: 0; FAIL: 0; PARTIALLY VERIFIED: 6; NOT TESTED: 0; BLOCKED: 0.
- Overall status: PASS 0; FAIL 0; PARTIALLY VERIFIED 51; NOT TESTED 11; BLOCKED 0. Audit remains incomplete.


## 14. Phase 8 Category Results: Property

### Registry scope and category outcome

The actual `property` registry has four routes: Rental Yield, Stamp Duty & Reg., Rent vs Buy, and Down Payment Plan. No other Property calculator is registered. Each route received an independent arithmetic fixture through the calculation helpers and a route-level component interaction/reset test. All four remain **PARTIALLY VERIFIED**, because browser visual/responsive testing, state restoration after refresh, calculator-specific history/favorites behavior, and exhaustive UI validation were not performed. No calculator is marked PASS.

| Calculator | Formula and independent fixture | Actual outcome and evidence | Status |
|---|---|---|---|
| Rental Yield | Annual gross rent = monthly rent × 12. Collected rent = gross × occupancy. Net rent = collected rent − monthly expenses × 12. Value INR6,000,000; rent INR30,000/month; expenses INR5,000/month; occupancy 90% => gross INR360,000, collected INR324,000, expenses INR60,000, net INR264,000, gross yield 6%, net yield 4.4%. | `rentalYield` returns those amounts and percentages (floating point tolerance 1e-12 percentage points). Route test changes expense and occupancy, checks result does not show NaN/Infinity, and verifies Reset restores INR5,000 and 95%. | PARTIALLY VERIFIED |
| Stamp Duty & Reg. | Duty = value × manually entered duty rate. Registration = min(value × entered registration rate, manually entered cap). INR7,500,000 at 6%, 1%, cap INR30,000 => INR450,000 + INR30,000 = INR480,000 charges; all-in INR7,980,000. | Helper matches exact arithmetic. Route test changes the rate, changes jurisdiction context, and verifies the entered rate remains 4.5%. Zero, negative value, decimal rate and >100% rate helper cases covered. | PARTIALLY VERIFIED |
| Rent vs Buy | Scenario simulation: amortizing mortgage at monthly rate; property compounds at appreciation assumption; rent escalates annually; maintenance is based on property value; renter portfolio starts with down payment and transaction cost and receives monthly owner housing cost less rent, invested at entered return. Fixture: price INR120,000, rent INR1,000/month, 50% down, 0% mortgage/appreciation/escalation/maintenance/transaction/return, 1-year loan and hold => EMI INR5,000, balance 0, buyer equity INR120,000, renter portfolio INR108,000, buyer scenario +INR12,000. A second zero-rent/zero-down fixture with a 0% one-year loan gives INR120,000 final buyer equity and INR120,000 renter portfolio. | Helper matches both fixtures; first reports INR12,000 annual rent, second is equal at INR120,000. Route test changes holding period to 5 years, checks changed label and renter portfolio result, absence of NaN/Infinity/undefined, and Reset to 20 years. | PARTIALLY VERIFIED |
| Down Payment Plan | Down payment = price × selected percent. Acquisition cost estimate = price × selected estimate percent. Savings gap = max(0, down + costs − savings). Monthly target = gap / whole months. Fixture: INR5,000,000; 20%; 7%; INR500,000 savings; 24 months => INR1,000,000 down, INR350,000 costs, INR4,000,000 loan, INR850,000 gap and INR35,416.6667/month. | Helper matches the fixture; full funding returns zero monthly target. Negative amount, out-of-range down payment, and zero-month horizon throw. Route test changes horizon and verifies reset to 24 months. | PARTIALLY VERIFIED |

### Defects fixed and assumptions

- Rental Yield previously called 80% of gross yield “Net Est.” without any expense or vacancy inputs. It now exposes entered monthly operating expenses and occupancy, and calculates gross/collected/net rent and gross/net yields. This is a simplified yield estimate; it excludes taxes, financing, capital expenditure, vacancy timing, and appreciation.
- Stamp Duty & Reg. previously selected fixed rates for eight states and presented them as state-aware. Such rates vary with local jurisdiction, property/buyer category and applicable current rules. The embedded state-rate map is removed. State selection is context only; the user manually enters duty rate, registration rate and cap. The result labels these as illustrative estimates. No official current rate is asserted or verified in this phase.
- Down Payment Plan previously hardcoded 20% down and omitted costs, existing savings and purchase timeline. It now computes these from inputs. Acquisition cost percent is explicitly an estimate, not a statutory schedule.
- Rent vs Buy previously ignored monthly rent, mortgage amortization, maintenance and holding-period input; it compared two unrelated fixed-growth values. It now simulates loan balance, property value, rent escalation, maintenance and renter portfolio using the displayed assumptions. It is an illustrative scenario, not a forecast or recommendation. The simplified model omits taxes, insurance, maintenance timing, selling proceeds/fees, rent deposit, investment taxes, transaction-cost financing, and precise cashflow timing. The UI labels assumptions as assumptions/estimates. Negative renter portfolio can occur if the modeled renter cashflow is negative; this is a net wealth comparison, not an account balance guarantee.
- Shared manual sliders restrict most normal route input to non-negative values. Helper validation tests cover negative values, zero boundaries and selected decimals/extremes, but malformed text entry and every UI control boundary were not exhaustively tested.

### UI, test and remaining-work evidence

- Component tests cover input changes, result changes, Reset, and stamp jurisdiction/rate independence. Rent vs Buy data supplies a yearly table and chart series. These data structures are exercised indirectly by route rendering; chart/table appearance was not inspected in a real browser. There is no separate Calculate button; results update reactively.
- Added four helper regression tests and four Property route interaction tests. The helper fixtures are independently calculated arithmetic/zero-rate cases, not values generated by the application under test; further cases cover zero rent, large property value with decimal rent, invalid percentages/tenure, negative amounts and fully funded savings. Formula tolerance is INR0.01 for rupee amounts and 1e-12 for the yield assertion; displayed currency is rounded by the app's INR formatter.
- Browser automation and desktop/tablet/mobile visual testing were not performed. Refresh persistence, browser back/forward, exports, history/favorites integration, and accessibility review remain unverified for Property.
- No government source was used to assert statutory stamp-duty or registration rates. Rates are manually supplied estimates and require verification for a particular transaction.
- Test suite: **219/219 passing across 8 files**. Production build passed on 2026-12-23. Largest output chunk is `FinancialChart` at 491.20 kB; app chunk is 394.20 kB; none exceeds 500 kB.

### Phase 8 totals

- Registered Property calculators: 4; individually reviewed: 4.
- PASS: 0; FAIL: 0; PARTIALLY VERIFIED: 4; NOT TESTED: 0; BLOCKED: 0.
- Overall status: PASS 0; FAIL 0; PARTIALLY VERIFIED 55; NOT TESTED 7; BLOCKED 0. The audit remains incomplete. Business verification has not started.


## 15. Phase 9 Category Results: Business

### Registry scope and category outcome

The registry has **3 Business calculators**: Profit & Loss, Break-Even, and Working Capital. All 3 were individually reviewed through independently calculated helper fixtures and route-level component tests. All remain **PARTIALLY VERIFIED** because browser visual/responsive behavior, refresh state restoration, and calculator-specific history/favorites behavior were not tested.

ROI Calculator is registered in `advanced`, and GST Calculator is in the tax category; neither is a Business category route and neither was repeated. No separate Business Markup, Discount, Cash Flow, or Revenue calculator is registered. No GST inputs exist in the three Business routes, so the business P&L result does not treat GST collected as revenue or expense. The existing GST calculator remains the app's GST implementation.

| Calculator | Formula and independent fixture | Actual outcome and evidence | Status |
|---|---|---|---|
| Profit & Loss | Gross profit = revenue − COGS; operating profit = gross profit − operating expenses. INR1,000,000 revenue − INR600,000 COGS = INR400,000 gross profit; less INR250,000 operating expenses = INR150,000 operating profit. Gross margin = 40%; operating margin = 15%. | `profitAndLoss` matches exact arithmetic. Zero revenue with costs returns negative absolute profit and zero percentage margins because percentage denominators are zero. Large decimal fixture is asserted within floating-point tolerance. Route test changes revenue, checks pre-tax label and no NaN/Infinity, and Reset returns revenue to INR2,500,000. | PARTIALLY VERIFIED |
| Break-Even | Contribution per unit = selling price − variable cost. If positive, units = ceiling(fixed cost / contribution); revenue = units × selling price. INR400,000 / (INR1,200 − INR700) = 800 units; break-even revenue INR960,000. Decimal boundary: INR101 / (INR10 − INR3) rounds up to 15 units. | Helper matches both fixtures. Zero contribution and negative contribution return `null` for units/revenue, displayed as “Not reachable”; no Infinity is returned. Route test sets price equal to variable cost, checks visible N/A outcome and no NaN/Infinity, then resets price and variable cost. | PARTIALLY VERIFIED |
| Working Capital | Net working capital = current assets − current liabilities. Current ratio = current assets / current liabilities when liabilities > 0. INR450,000 − INR150,000 = INR300,000; ratio 3:1. With zero liabilities, ratio is undefined and represented as null/N/A. | Helper matches exact fixture. Zero liabilities produces null instead of division-by-zero; zero assets with liabilities gives a negative working-capital balance. Route test sets liabilities to zero, checks finite N/A output, then resets to INR1,500,000. Chart data uses current assets and liabilities categories. | PARTIALLY VERIFIED |

### Defects fixed and assumptions

- Profit & Loss silently multiplied positive operating profit by 75%, implying a flat 25% tax rate without any tax input or stated basis. This was removed. The result now shows operating profit and operating margin **before tax**, plus gross profit and gross margin. It does not claim after-tax net profit. Tax is outside this calculator's supported inputs.
- Break-Even used `Infinity` when contribution was zero or negative. It now returns null break-even units/revenue and labels the result “Not reachable”; no invalid numeric output is sent to formatters or exports.
- Working Capital's inputs were labeled generic total assets/liabilities although the current ratio formula is a liquidity ratio. Inputs and output are now identified as current assets/current liabilities. Zero liabilities produce an N/A ratio, not a finite-looking substitute or Infinity.
- Business sliders allow zero boundaries. Helpers reject negative and non-finite values. COGS above revenue and operating expenses above gross profit are allowed and shown as losses. Currency formatting rounds through the existing INR formatter; percentage displays use one decimal place.
- The P&L has no income tax input, balance-sheet categories, financing items, or other income. Working Capital only accepts aggregate current assets/liabilities; no inventory exclusion or quick ratio is supported. Break-Even assumes constant unit price/cost and fixed costs over the modeled range.

### UI, tests and remaining-work evidence

- Route tests cover the visible inputs, reactive updates, zero contribution, finite outputs and Reset for each of the 3 calculators. There is no separate Calculate button. Working Capital currently supplies chart data; chart rendering was not inspected in a real browser. None of the routes has a multi-row financial table.
- Added 3 independent helper regression tests in `src/calculations/business.test.js` and 3 route interaction tests in `src/AppNavigation.test.jsx`. Fixtures cover zero/decimal/large values, losses, zero revenue, positive/zero/negative contribution, zero liabilities, and invalid negative/non-finite helper inputs.
- Browser automation and desktop/tablet/mobile visual testing were not performed. Refresh persistence, browser back/forward, exports, history/favorites behavior, and exhaustive malformed input tests remain unverified for Business.
- Test suite: **225/225 passing across 9 files**. Production build passed on 2026-12-23. Largest chunk is FinancialChart at 491.20 kB; app chunk is 396.01 kB; no chunk exceeds 500 kB.

### Phase 9 totals

- Registered Business calculators: 3; individually reviewed: 3.
- PASS: 0; FAIL: 0; PARTIALLY VERIFIED: 3; NOT TESTED: 0; BLOCKED: 0.
- Overall status: PASS 0; FAIL 0; PARTIALLY VERIFIED 58; NOT TESTED 4; BLOCKED 0. Audit remains incomplete. Currency and International verification has not started.


## 16. Phase 10 Category Results: Currency & International

### Registry scope and status

The registry has **one relevant calculator**, Currency Converter at `/calculator/currency`. No separate International calculator or route is registered. The Currency Converter was individually reviewed and is **PARTIALLY VERIFIED**; real browser/responsive checks and refresh, history/favorites, and export behavior remain unverified. No Advanced Financial Tools or Comparison Studio work was started.

| Calculator | Independent formula/reference | Expected and actual | Status |
|---|---|---|---|
| Currency Converter | Rate input means target currency units per 1 source currency unit; result = amount × rate. Independent fixture: USD100 × 84.5 INR/USD = INR8,450. Reciprocal quote 1/84.5 USD/INR: INR8,450 × (1/84.5) = USD100. | Helper returns INR8,450 and USD100 (inverse tolerance 1e-12). UI fixture with USD100 and rate 84.5 displays INR8,450.00. INR100 at entered reciprocal quote displays USD1.18 (currency display rounding). Same currency returns input unchanged without a rate. | PARTIALLY VERIFIED |

### Rates, validation, precision and fixes

- Previous implementation used fixed values for INR, USD, EUR, GBP, AED and JPY, called them “Cached Ref”, and had no source or timestamp. No API or live exchange-rate service was present. Those unsupported fallback values were removed.
- Cross-currency conversions now require a positive, finite, manually entered quote. Empty, zero, negative, NaN and infinite rates produce a clear “Conversion unavailable” state. Missing/non-finite amounts and a finite amount/rate product that overflows the numeric range are rejected. Same-currency conversions return the original amount without requiring a rate. Supported codes are INR, USD, EUR, GBP, AED and JPY; unsupported codes are rejected by the helper.
- Manual rate direction is shown as target units per source unit. The UI explicitly says the rate is illustrative, not live or independently verified, and that providers may apply fees/spreads. No exchange-rate date/source is claimed because no data provider is connected.
- Results use `Intl.NumberFormat('en-IN', { style: 'currency', currency })`, so display precision follows currency conventions (for example, JPY has no minor-unit decimals). ISO currency codes accompany the output to disambiguate symbols. The helper preserves full numeric precision; rounding occurs only in formatted display.
- Currency conversion has no transfer fee or markup model, no loading state and no live-rate error state; these features are not implemented. The manual quote field is required only when currencies differ. Negative amounts are accepted by the pure conversion helper as signed arithmetic, while the standard route amount slider is non-negative.

### Regression and interaction evidence

- Added 10 cases in `src/calculations/currency.test.js`: forward and reciprocal conversion fixtures; same-currency conversion; zero, small, decimal and large values; currency-specific display precision; missing, zero, negative, non-finite rates; non-finite amount; unsupported currency.
- Added 1 route interaction test in `src/AppNavigation.test.jsx` covering the default missing-rate message, amount/rate changes, forward/reverse currency dropdown selections, same-currency behavior, reset, and no NaN/Infinity output. Inputs update reactively; no separate Calculate button exists.
- These are component/automated tests, not real browser verification. Desktop, tablet, mobile layout, visual output, refresh persistence, browser back/forward, history/favorites, and PDF/Excel exports remain unverified.
- Test suite: **236/236 passing across 10 files**. `npm audit` reported **0 vulnerabilities**. Production build passed on 2026-12-23; the largest chunk is FinancialChart at 491.20 kB and the app chunk is 397.56 kB; no chunk exceeds 500 kB.

### Phase 10 totals

- Registered Currency & International calculators: 1; individually reviewed: 1.
- PASS: 0; FAIL: 0; PARTIALLY VERIFIED: 1; NOT TESTED: 0; BLOCKED: 0.
- Overall status: PASS 0; FAIL 0; PARTIALLY VERIFIED 59; NOT TESTED 3; BLOCKED 0. Audit remains incomplete.


## 17. Phase 11 Category Results: Advanced Financial Tools

### Registry scope and status

The actual `advanced` registry has **3 calculators**: ROI Calculator (`/calculator/roi`), Stock Average (`/calculator/stock-avg`), and Brokerage Estimator (`/calculator/brokerage`). Each was reviewed with independent fixture tests and route interaction/reset checks. Each remains **PARTIALLY VERIFIED** because browser visual/responsive testing, refresh persistence, calculator-specific history/favorites, and export inspection were not performed.

| Calculator | Formula and independent fixture | Expected versus actual | Status |
|---|---|---|---|
| ROI Calculator | Total ROI = (final − initial)/initial. Annualized = (final/initial)^(1/years) − 1. Independent case INR1,000,000 to INR1,210,000 in 2 years: gain INR210,000; total ROI 21%; annualized 10%. | Helper matches 21% and 10%. UI displays `10.00%` annualized and `21.00%` total. INR100 to INR121 in half a year annualizes to 46.41%; final value zero is −100% annualized. Initial zero and duration zero are rejected. | PARTIALLY VERIFIED |
| Stock Average | Weighted average purchase cost = Σ(quantity × price)/Σ(quantity). Independent case 50 shares × INR1,200 + 30 × INR1,050 = INR91,500 / 80 = INR1,143.75. | Helper returns INR1,143.75. Route changed first lot to 100 shares => total cost INR151,500 / 130 = INR1,165.3846, displayed INR1,165.38. Empty quantity becomes a validation error; zero total quantity displays N/A. | PARTIALLY VERIFIED |
| Brokerage Estimator | Gross P&L=(sell−buy)×quantity. Turnover=buy×quantity + sell×quantity. Brokerage estimate=turnover×entered brokerage percentage; additional estimate=turnover×entered additional percentage. Buy INR100, sell INR110, qty 10: gross INR100, turnover INR2,100; entered rates 0.1% and 0.5% => costs INR2.10 and INR10.50; net estimate INR87.40. | Helper and UI match INR87.40. A loss fixture (buy INR110, sell INR100, qty 10, zero costs) returns −INR100. Default costs are zero until entered; no market or statutory rate is claimed. | PARTIALLY VERIFIED |

### Defects fixed and assumptions

- ROI/CAGR shared `calcCAGR` silently clamped initial value to at least INR1 and duration to at least 0.1 years. ROI now uses `returnMetrics`, which validates positive initial value, final value ≥0, and a duration >0 and ≤100 years; it computes total and annualized returns separately and rejects numeric overflow. Annualization is geometric and assumes one initial value and one terminal value, with no intermediate cash flows, fees, taxes, or inflation. Irregular cash flows belong in XIRR; this ROI route does not attempt to replace it.
- Stock Average previously mutated objects inside a shallow-copied state array and converted an empty field into zero through `safeNum`. Order edits are now immutable, empty values remain empty until validated, and helper calculations reject missing, negative, non-finite or overflowing values. All-zero quantity returns N/A instead of pretending an average price is zero. Inputs may include fractional quantity and price; result displays INR to two decimals.
- Brokerage Estimator previously hardcoded an unexplained capped 0.06% fee plus 0.12% turnover charge while calling the result “statutory charges/taxes”. That schedule and claim were removed. The UI now accepts brokerage and additional cost estimate percentages, defaults both to zero, and labels them user-entered estimates. Calculation applies each entered percentage to combined buy+sell turnover. This is a simplified estimate; it does not implement exchange-specific brokerage caps, GST, STT, stamp duty, SEBI fees, DP charges, or broker-specific rounding. Actual charges must be checked with the broker.
- No tax, statutory, market-return or fee rates are inferred by these Advanced helpers. Currency display keeps two decimals for trade/price values. ROI annualized return uses a stable log/expm1 expression and explicitly rejects outputs outside finite numeric range.

### Regression and interaction evidence

- Added 3 independent tests in `src/calculations/advanced.test.js`: ROI total/annualized and fractional period, zero final/initial/period and overflow; weighted average expected cost, decimal/zero/missing/negative entries and input immutability; brokerage turnover, fee arithmetic, loss, zero quantity, invalid rates and overflow.
- Added 3 route tests in `src/AppNavigation.test.jsx`: ROI values, invalid zero initial and reset; Stock Average input update, empty validation, add/remove and reset; Brokerage price, quantity, manual cost estimates and reset. All routes update reactively; there is no separate Calculate button. Stock Average supplies a schedule table, whose rendered rows are exercised by component output but not visually inspected in a browser.
- Automated tests do not establish visual, responsive, persistence, history/favorites, PDF/Excel export, or real browser behavior. Those checks remain outstanding.
- Full suite: **242/242 tests passing across 11 files**. Production build passed on 2026-12-23. `npm audit` reports **0 vulnerabilities**. Largest chunk is FinancialChart at 491.20 kB; app chunk is 401.02 kB; no chunk exceeds 500 kB.

### Phase 11 totals

- Registered Advanced Financial Tools calculators: 3; individually reviewed: 3.
- PASS: 0; FAIL: 0; PARTIALLY VERIFIED: 3; NOT TESTED: 0; BLOCKED: 0.
- Overall status: PASS 0; FAIL 0; PARTIALLY VERIFIED 62; NOT TESTED 0; BLOCKED 0. Audit remains incomplete. Comparison Studio verification has not started.


## 18. FINWise Branding Migration

- Pre-change project-wide search found **78** case-insensitive old-brand occurrences in source, page metadata, documentation, export filenames and test fixtures.
- Updated the app logo/header/footer, guides and author label, legal pages, page titles/descriptions, HTML application metadata, README, and package description to FINWise. Home/browser title is exactly `FINWise`.
- Added a FINWise SVG favicon and an HTML icon reference. No PWA manifest or service worker was present; none was introduced.
- PDF, Excel and CSV downloads now use FINWise filenames and report titles. Existing exports remain generated through the same code paths.
- Renamed the audit files to `FINWISE_AUDIT_REPORT.md` and `FINWISE_VERIFICATION_TRACKER.md`, and updated references.
- Browser favorites, history and guide bookmarks now use FINWise storage keys. A one-time migration transfers data from legacy storage keys and removes those old keys, preserving existing browser data.
- Post-change whole-project search finds **9** old-brand text occurrences, all intentional legacy-storage migration fixtures: 3 old key strings used by the migration reader and 6 matching setup/removal assertions in the migration test. None are rendered or used as the new storage keys. No other old branding reference remains.
- Added 2 branding regression tests for document titles and legacy storage migration. Full suite: **244/244 passing across 11 files**. Production build passed; largest chunk is 491.20 kB and app chunk is 401.10 kB. `npm audit` reports **0 vulnerabilities**. Real browser visual inspection was not performed.

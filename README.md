# FINWise

Responsive Indian financial calculator app built with React, Vite, JavaScript, React Router, Recharts, and Lucide.

## Run locally

```sh
npm install
npm run dev
```

## Verify

```sh
npm test
npm run build
```

## Deploy to GitHub Pages

The `main` branch deploys automatically through `.github/workflows/deploy-pages.yml`. In the repository settings, open **Pages** and set **Build and deployment → Source** to **GitHub Actions**. The project site URL is `https://a-thiyagarajan.github.io/FINWise/`.

Current calculator tools: EMI and amortization, SIP with step-up, lumpsum, compound interest, GST, inflation, rental yield, break-even, salary hike, and manual-rate currency conversion. Results, charts, comparison scenarios, and CSV exports use actual entered values. History and favorites are kept in local browser storage.

Audit documentation: `FINWISE_AUDIT_REPORT.md` and `FINWISE_VERIFICATION_TRACKER.md`.

Tax and currency tools use transparent user inputs; the app does not claim verified current statutory tax rules or live exchange rates. Investment estimates are hypothetical. Refer to the in-app disclaimer before relying on estimates.

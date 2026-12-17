# יד ליחיד / Yad LaYachid

A Hebrew-first, front-end-only income and expense report generator for Israeli insolvency proceedings. The default mock mode provides a complete family-of-four demo without sending documents anywhere.

## Run locally

```sh
bun install
bun run dev
```

Tests:

```sh
bun run test
```

## Privacy architecture

- No database, authentication, accounts, analytics, cookies or server-side exports.
- User details and files live only in React memory. Refreshing or closing the tab erases them.
- Word, report PDF and supporting-document PDF files are generated in the browser.
- Hebrew and English fonts are bundled locally; the app makes no third-party font or tracking requests.

## Processing configuration

Mock mode is on by default. To connect the n8n workflows, copy `.env.example` to `.env` and set:

```sh
VITE_USE_MOCK=false
VITE_N8N_BASE_URL=https://your-n8n-host.example/webhook
```

The typed client in `src/lib/api.ts` implements `/extract`, `/compile` and `/report-problem`. Do not add authentication headers or personal data to `/report-problem`.

## Main modules

- `src/config/brand.ts`: the single location for product names, taglines and contact email.
- `src/lib/report.ts`: stable report lines, validation, periods and calculations.
- `src/lib/report-context.tsx`: in-memory wizard state and three-worker extraction queue.
- `src/components/report-document.tsx`: the always-Hebrew RTL report.
- `src/lib/export-*.ts`: browser-generated Word, PDF and supporting-document packet.

The legal pages are drafts and require lawyer review before production use.

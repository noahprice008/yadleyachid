# יד ליחיד — implementation plan

## Goal

Build a complete, front-end-only Hebrew-first demo that turns uploaded financial documents into an editable Israeli insolvency income-and-expense report, then exports the report and supporting documents entirely in the browser.

Use **יד ליחיד** as the Hebrew name and **Yad LaYachid** as the English name everywhere. Do not use “שער” or “Sha’ar”. Keep both names, the tagline, logo text and contact email in `src/config/brand.ts` so a later rename requires one file change.

The project has no app yet. Scaffold a TanStack Start web app with TypeScript, Tailwind and the existing Lovable UI conventions while preserving the brief’s front-end-only architecture. Do not enable Lovable Cloud or add a database, authentication, accounts, analytics, trackers, cookies or server-side report generation.

## Build order

### 1. Foundation, brand and privacy safeguards

- Create the app shell, routes, theme tokens and reusable controls.
- Add `src/config/brand.ts` with Hebrew name `יד ליחיד`, English name `Yad LaYachid`, tagline, logo text and `CONTACT_EMAIL`.
- Add `src/config/app.ts` with `PAYMENT_MODE: "free"`, `MAX_FILES_PER_MONTH_RECOMMENDED = 30`, `MAX_FILE_MB = 15`, and a hidden, clearly marked future payment insertion point before download.
- Use deep navy, light blue, white and soft grey; Frank Ruhl Libre for headings and Heebo or Assistant for body text. Use a small scales-of-justice line icon without flags or national emblems.
- Add Hebrew and English dictionaries. Hebrew is the default with full RTL; English switches the interface to LTR. Generated reports always remain Hebrew RTL.
- Header language choices: עברית and English enabled; العربية, Русский and Français disabled with “בקרוב / Coming soon”.
- Show the permanent trust notice on every page: “אנחנו לא שומרים את המידע שלכם. המסמכים נקראים, הדו"ח נוצר, והכול נמחק כשאתם סוגרים את הדף.”
- Keep all user data in React memory only. Do not use browser storage, cookies or URL parameters for user data. Warn with `beforeunload` while a report contains data, and provide a clear-all action that resets the complete state.

### 2. Shared report model, API contract and realistic mock mode

- Define stable line keys once in a shared constants file and reuse them in the report tables, API types, mock responses, review editor and exporters.
- Model two- and six-month periods, including year-crossing periods, one-time amounts, row totals, confidence flags, manual overrides and user-added lines.
- Create the typed n8n client in `src/lib/api.ts` and the simulator in `src/lib/mock.ts`.
- `VITE_USE_MOCK=true` is the default. Mock mode returns realistic family-of-four data for either report length, extraction flags, missing-month examples and short delays, allowing the complete demo without external services.
- Real mode uses only `POST` endpoints beneath `VITE_N8N_BASE_URL`:
  - `/extract`: multipart file, `periodStart` and `periodMonths`; returns `docType`, covered periods, extracted items and issues.
  - `/compile`: JSON period, household and extracted items; returns cells, flags and missing bank/credit-card months.
  - `/report-problem`: JSON containing only error code, step and browser, never personal or document data.
- Include friendly timeout, network, unsupported-file and extraction-error states with the configured contact email. Never log user data to the console.

### 3. Public pages and shared layout

- Landing page: clear value statement, “Start your report” action, three-step explanation, privacy promise, free-during-testing badge and short disclaimer.
- Wizard route with a stepper for Details, Upload, Processing, Review and edit, and Download.
- Privacy Policy, Terms of Use and Disclaimer in Hebrew and English. Each displays “טיוטה, טעונה אישור עורך דין / Draft, pending lawyer review” and covers automated/AI processing, no storage by the app, no sale or secondary use, user responsibility, possible mistakes and no legal advice.
- Add a simple localized 404 page and a footer with legal links, contact email and “Free during testing”.

### 4. Details step

- Validate full name, Israeli ID with check digit, required six- or seven-digit trustee file number, optional insolvency file number, start month/year, address and phone, with Hebrew validation messages.
- Offer only two report-length radio cards: two months and six months. Derive consecutive months correctly across year boundaries.
- Collect household size, spouse status, number of children and whether a child under three has two working parents. Enable spouse income only when applicable.
- Require the first acknowledgement checkbox, with links to Terms, Privacy and Disclaimer, before continuing.

### 5. Upload step

- Show the grouped “מה צריך להעלות / What to upload” checklist. Mark complete bank and credit-card coverage as required; list income, housing, bills and other supporting documents from the brief.
- Provide a large drag-and-drop area and file picker supporting multiple selections and repeated upload rounds, including mobile camera/gallery selection.
- Accept PDF, JPG, PNG and WEBP up to 15 MB each. Reject other files clearly.
- Show each file’s name, size, type icon, status and remove action, plus the uploaded count and the 30-files-per-month recommendation.
- Include the “no need to sort” tip and soft guidance below three files per month. Block continuation when no files exist; defer full statement-coverage checks until processing.

### 6. Processing and recovery

- Send files individually through a queue with three concurrent extractions and two automatic retries per file.
- Show overall progress and per-file waiting, reading, done and problem states.
- After extraction, send JSON only to compile the draft report.
- Present unreadable files, non-financial documents and missing monthly bank or credit-card statements in a “Needs your attention” panel.
- Give every problem a replace/re-upload action and a manual-entry alternative that opens Review with the relevant cells highlighted. Allow progress only after replacement or the manual-entry choice.

### 7. Review and edit

- Render a white A4-like Hebrew RTL document on a grey desk, with every amount editable inline and totals recalculated immediately.
- Normalize empty amounts to zero throughout editing and export.
- Include the complete income and expense rows from the brief, month columns, relevant one-time column, row totals, household food label and an on-by-default, clearly labelled monthly balance helper row.
- Add auto-filled, low-confidence amber and manual blue states, a legend and extraction-reason tooltips.
- Support custom rows under additional income and exceptional additional expenses.
- Show the responsibility warning at the top and require the second confirmation checkbox at the bottom.

### 8. Browser-generated downloads

- Require the third responsibility checkbox immediately above the download buttons.
- Generate an editable Word `.docx` with `docx`, real RTL paragraphs/tables and a Hebrew font.
- Generate an A4 PDF with the same Hebrew RTL structure and an embedded Hebrew font. Verify rendering in the running app; if visual Hebrew output is unreliable, provide a print stylesheet and `window.print()` fallback and disclose it.
- Build the supporting-documents PDF in the browser with `pdf-lib`, converting images to pages and adding a simple index/separator pages. Include all used document types for two-month reports; include only bank statements and payslips for six-month reports, based on extracted `docType`.
- Leave declaration, current address, phone, date line and handwritten signature line in the report. Keep drawn-signature embedding out of the initial scope as an optional later enhancement.
- Add “Start a new report / clear everything”, which wipes all in-memory files and report data.

## Technical details

- Organize code into configuration, localization, report domain/constants, API/mock clients, wizard state, shared UI, report editor and export modules.
- Keep comments in English and prepare clean, typed source suitable for continued developer maintenance.
- Reuse the same report model and line definitions for screen, Word and PDF output to prevent divergent totals or labels.
- Use logical CSS properties and mirrored directional icons; retain RTL inside the report even when the interface is English.
- No persistence or backend secrets are needed. Only the public n8n base URL and mock toggle are environment configuration.
- Add focused tests for Israeli ID validation, two-/six-month period generation across years, zero normalization, total and balance calculations, custom rows, six-month supporting-document filtering and required confirmation gates.
- Check keyboard navigation, visible focus, labels, contrast, mobile layouts and both Hebrew RTL and English LTR flows.
- Run the mock end-to-end journey with valid uploads, retry/problem recovery, manual edits, all three confirmations and each download. Inspect Hebrew report output and exported files rather than relying only on successful button clicks.

## Completion criteria

A visitor can open the Hebrew or English demo, enter valid details, upload several sample files, watch realistic processing, resolve a flagged issue, edit the full Hebrew report and download PDF, editable Word and the correctly filtered supporting-documents packet. No user data survives refresh or tab closure, no backend is enabled, and every visible brand instance comes from the single `יד ליחיד / Yad LaYachid` brand configuration.

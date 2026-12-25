# Current work

- [x] Apply the דוחקל name, professional teal-and-ink identity, logo and favicon; verify both languages and phone layout.
- [x] Build the branded Hebrew/English shell, landing page and draft legal pages.
- [x] Implement the in-memory five-step wizard, validation, uploads and mock processing.
- [x] Build the editable Hebrew report and browser-generated Word, PDF and supporting-document downloads.
- [x] Verify local font loading, phone layout, recovery paths, data erasure and exported files in the browser.

Live n8n extraction waits for the external workflows and `VITE_N8N_BASE_URL`. The contact email remains `CONTACT_EMAIL`, and the legal pages require lawyer review.

# Dec 17 2026 changes

- [x] Consolidated report lines (telecom; property tax + water), removed safe-room line, grouped into categories, one-time column removed.
- [x] One A4 page for PDF and Word (checked by converting the Word file and counting pages), digital signature, 100-file cap.
- [x] Income/expense gap flag (over 2,000 either way), shorter step 1 (personal details confirmed on the review screen), demo-data banner and watermark.
- [x] Optional full-year mode (12 months split into six 2-month reports, ZIP downloads) and an opt-in reminder box.

Open: the `/extract`, `/compile` and `/reminder` n8n endpoints do not exist yet. Until they do the app runs on invented demo data. `/reminder` must keep only the email and send date and delete the address after sending.

# Dec 21 2026 changes

- [x] Camera photo and screenshot capture on phones and tablets (scaled down in the browser); desktop shows a note.
- [x] כלכלה holds food, household and miscellaneous expenses; new "שונות" line for unreadable or uncategorized files.
- [x] Review screen: fields without amounts are striped, receipts more than 3 days outside the period are left out and listed, months without receipts are filled from statements and marked as estimates.
- [x] Floating header with call-to-action, compact language dropdown, logo returns home and to the top, back-to-top, ELEVEX credit, admin link.
- [x] Admin dashboard at /admin (law / law) with KPIs, revenue at ₪20 per report, AI usage against the Gemini tier, live / history / analytics, and placeholder products.

Open: the dashboard shows sample data until the workflow reports usage. The Gemini daily limit (1,500) and the placeholder product names in `src/config/admin.ts` are assumptions. The n8n reading prompt should also learn the wider כלכלה category.


# Current coordinated update

- [x] Replace the evacuee income label with miscellaneous income and editable sources; preserve existing amounts.
- [x] Cache each document result, skip unchanged documents, preserve edits, and support individual retries.
- [x] Add bilingual upload notice and completion feedback; test desktop and phone flows.

# Payment testing update

- [x] Add a bilingual ₪0 test payment step after details and before uploads.
- [x] Check navigation, retained details and phone/desktop layouts.
- [ ] Activate real Morning payments only after owner approval and connection setup.

# Roadmap — Trust Foundations

- [x] Public audit verification: exact filed-hash lookup, local JSON integrity check, audit-record download, and signed-out end-to-end tests

- [x] 1. Shared PII module (browser + server)
- [x] 2. Store redacted text only (additive; drop original_text waits on user confirmation)
- [x] 3. Prompt-injection fencing
- [x] 4. Strict Zod output validation + retry + invalid state
- [x] 5. Generation runs written by server (service role), idempotent, supersede not delete
- [ ] 6. PROMPT_VERSION (constant added) + APP_COMMIT stored on every redesign/log
- [ ] 7. Hygiene: lockfile, engines, tests
- [x] Follow-up: generation_runs SELECT-only; 'unvalidated' default, existing rows 'legacy' + UI note; case-insensitive national ID + backfill + lowercase test
- [ ] Step two: drop original_text — blocked on user confirming redacted_text
- [x] ZNQF × ZIMCHE mapping table → log section 7 + QA readiness
- [x] Verify official ZIMCHE QA source and replace unsupported attribute claims across tracker, section 7 and QA readiness
- [x] Test source-aware mapping checks and verify sample generation → governance log PDF → QA review → tracker
- [x] Confirm whether an approved attribute document exists — user holds none (2026-12-10); formal clearance stays unavailable, pilot export unblocked
- [ ] Populate a verified official graduate-attribute list — blocked: no approved ZIMCHE or institution/programme document is held; QA standards cannot substitute for it

# Roadmap — Trust Foundations

- [x] 1. Shared PII module (browser + server)
- [ ] 2. Store redacted text only (additive step done first; drop original_text waits on user confirmation)
- [ ] 3. Prompt-injection fencing
- [ ] 4. Strict Zod output validation + retry + invalid state
- [ ] 5. Generation runs (server-written only, idempotent, supersede not delete)
- [ ] 6. PROMPT_VERSION + APP_COMMIT stored on every redesign/log
- [ ] 7. Hygiene: lockfile, engines, tests
- [ ] Follow-up: generation_runs SELECT-only for owners; validation_status default 'unvalidated', existing rows 'legacy' + UI note; case-insensitive national ID + re-backfill + lowercase test
- [ ] Step two: drop original_text — blocked on user confirming redacted_text

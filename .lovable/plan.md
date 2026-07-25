
## KudzidzisAI PoC — Prompt 1 build plan

Goal for this pass: the full lecturer journey is clickable end-to-end with real auth, real database, real anonymisation gate, and a stubbed AI provider returning clearly-marked SAMPLE content. No real AI calls yet.

### Stack note
Your spec says "React + Vite + shadcn". This project is TanStack Start (React + Vite + shadcn under the hood), which fits the spec — routing lives in `src/routes/*` instead of a `pages/` folder. Supabase = Lovable Cloud (enabled in this step).

### 1. Enable Lovable Cloud
Provisions Postgres, Auth (email), and edge functions. No user setup.

### 2. Database (one migration, RLS on every table)
Tables exactly as specified:
- `profiles`, `assessments`, `redesigns`, `governance_logs`, `cultural_contexts`, `waitlist`
- `subject_area` as an enum (Economics & Business, Sciences, Engineering, Humanities & Law, Health Sciences, Education, Agriculture, Computing, Other)
- `variant` as an enum (`ai_assisted` | `ai_limited` | `ai_resistant`)
- `status` on assessments: draft / variants_generated / log_generated
- RLS: users see only their own rows; `waitlist` insert-only for anon; `cultural_contexts` readable by all
- GRANTs to `anon` / `authenticated` / `service_role` per policy
- Trigger to auto-create `profiles` row on signup
- Seed `cultural_contexts` with ~15 Zimbabwe replacements (Wall Street→ZSE, Amazon→TechZim/local e-commerce, Walmart→OK Zimbabwe, Uber→Vaya, Venmo→EcoCash, etc.)

### 3. Routes
- `/` — landing (public): positioning, 3-step explainer, waitlist form, cloud-twin honesty label
- `/auth` — email sign-in/sign-up (Supabase)
- `/_authenticated/dashboard` — list of assessments with status chips + "New Assessment"
- `/_authenticated/assessments/new` — title, course code, subject area, paste-text, file upload (PDF via pdf.js, DOCX via mammoth.js, parsed client-side)
- `/_authenticated/assessments/$id/anonymise` — anonymisation gate (details below)
- `/_authenticated/assessments/$id/processing` — three parallel skeleton cards
- `/_authenticated/assessments/$id/results` — three variant cards with radial workforce-alignment gauge, expandable markdown, Regenerate + Copy
- `/_authenticated/assessments/$id/log` — formal Governance Log preview, SHA-256 hash (first 12 hex), timestamp, Download PDF (jsPDF)
- `/_authenticated/assessments/$id/export` — WhatsApp plain-text export with 1,500-char auto-split into "Message 1 of N"

`/_authenticated` layout gates unauthed users to `/auth`.

### 4. Anonymisation gate (fully functional, not stubbed)
- Three required checkboxes (names / IDs / marks)
- Automatic regex scanner flags:
  - emails
  - phone numbers matching `+263…` and `07…` patterns
  - Zimbabwe national ID pattern `\d{2}-\d{6,7}[A-Z]\d{2}`
  - long letter-number codes that look like student IDs
- Each flag highlighted inline with one-click "Remove" (replaces with `[REDACTED]`)
- Continue button disabled until all checkboxes ticked AND zero unresolved flags
- Runs entirely client-side, no server call before this gate passes

### 5. AI provider module (stubbed, single choke point)
`src/lib/aiProvider.ts` exports exactly:
- `generateAssessmentVariants(input): Promise<VariantSet>`
- `generateWorkforceAlignment(assessmentText, variantText): Promise<AlignmentScore>`
- `generateGovernanceLog(input): Promise<LogDocument>`

Endpoint config lives in `src/lib/aiConfig.ts` (single constants file) so backend can later swap to a local model server without touching components. For this pass all three return fixed SAMPLE content clearly labelled `[SAMPLE OUTPUT — AI wiring pending]` at the top of each markdown block, with plausible per-variant text, scores in the 60–85 range, and realistic timing. No component imports any AI SDK directly.

### 6. Governance Log
Formal letterhead-style layout, deep green header, KudzidzisAI wordmark + "The Faculty AI Governance Workbench" sub-line. Contents: lecturer + institution, original assessment, three redesign rationales, AI tools considered, pedagogical justification, workforce alignment reasoning, SHA-256 hash of the log JSON (first 12 hex chars), ISO timestamp. Client-side PDF via jsPDF.

### 7. WhatsApp export
Plain-text render of the chosen variant in a monospace block, character count, Copy button, auto-split at 1,500 chars into `Message 1 of N` chunks.

### 8. Design system
Update `src/styles.css` tokens:
- `--primary` deep green `#1B4332`
- `--background` off-white `#FAFAF7`
- `--foreground` charcoal
- amber accent `#D97706` for scores/warnings
- Serif display font for the Shona wordmark; body sans; no gradients; no illustrations
- Landing hero: government-circular meets modern SaaS

### 9. Out of scope for this pass (explicit)
- Real Lovable AI Gateway calls (module is stubbed)
- Cultural rewriting engine (data is seeded; wiring comes when AI is wired)
- Edge functions (not needed until AI is wired)
- Payments, admin, analytics

### Files touched (high level)
- New migration under `supabase/migrations/`
- `src/styles.css` (tokens), `src/routes/__root.tsx` (head metadata + fonts)
- `src/routes/index.tsx` rewritten as landing page
- `src/routes/auth.tsx`, `src/routes/_authenticated/route.tsx` (gate), plus the 7 authed routes above
- `src/lib/aiProvider.ts`, `src/lib/aiConfig.ts`, `src/lib/anonymise.ts`, `src/lib/pdf.ts`, `src/lib/hash.ts`, `src/lib/whatsapp.ts`
- shadcn components as needed (button, card, input, checkbox, dialog, badge, progress, textarea, select, sonner)
- `pdfjs-dist`, `mammoth`, `jspdf`, `react-markdown` added

### Verification before hand-off
- Signup → dashboard → new assessment → paste text with a fake `+263 77 123 4567` → anonymisation gate flags it, Remove clears it, Continue enables → processing → 3 variant cards render with SAMPLE label + gauge → Governance Log renders with hash + timestamp → PDF downloads → WhatsApp export copies and splits correctly.
- Landing waitlist insert works while signed out.

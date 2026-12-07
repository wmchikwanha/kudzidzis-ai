# KudzidzisAI

## Teacher-controlled assessment redesign for Zimbabwean higher education

KudzidzisAI is a research and design prototype that helps university lecturers reconsider assessment in the generative-AI era without reducing the problem to unreliable AI detection.

It starts with an existing assessment and helps an academic examine how the task can produce stronger evidence of learning, judgement, verification, process and responsible use of AI. The aim is not to automate academic judgement, but to make assessment choices more deliberate, contextual and accountable.

> **Status:** research prototype for controlled demonstration and validation planning. Generated outputs are drafts for qualified academic review. KudzidzisAI does not certify compliance, determine misconduct, replace institutional policy or guarantee that an assessment is resistant to AI misuse.

**Live demonstration:** [kudzidzis-ai.lovable.app](https://kudzidzis-ai.lovable.app)

## Related publication

**[Seeing the thinking, not just the product: design of KudzidzisAI, a teacher-controlled tool for redesigning school-based project assessment in the generative AI era in Zimbabwe](https://doi.org/10.5281/zenodo.23601136)**

The publication explains the design rationale and intended Zimbabwean context. The repository is an evolving implementation artefact and should not be read as evidence that the approach has already been institutionally or empirically validated.

## How the workflow works

A lecturer can use the prototype to:

1. capture an existing assessment and its educational context;
2. identify and remove avoidable personal or student information before processing;
3. compare three redesign stances:
   - **AI-Assisted** — students use AI but must verify, critique and document their judgement;
   - **AI-Limited** — AI is permitted for defined parts of the task and restricted for others; and
   - **AI-Resistant** — the design relies more heavily on live, practical, oral or process-based evidence;
4. localise generic examples and assessment language to a Zimbabwean educational context;
5. review the implications through Zimbabwe Council for Higher Education (ZIMCHE)-oriented mapping and gap-checking; and
6. produce a structured judgement trail or faculty governance record for human review and institutional discussion.

The prototype also explores plain-text and WhatsApp-oriented output for settings where bandwidth, device access and data cost affect how assessment materials are shared.

## What makes the approach different

- **Redesign rather than detection:** the central response is to improve the assessment conditions and evidence of learning, not to claim that an automated detector can reliably identify authorship.
- **Process evidence:** drafts, verification, decisions, prompt use, feedback response and oral or practical evidence can become part of the assessment conversation.
- **Explicit alternatives:** academics can compare different levels of AI permission against the same learning purpose.
- **Contextual relevance:** examples and scenarios can be examined for fit with Zimbabwean learners and institutions rather than importing assumptions from another setting.
- **Governance trail:** the workflow records the rationale, choices, limitations and human decision points that would otherwise remain invisible.
- **Practical distribution:** outputs can be shaped for lower-bandwidth communication channels where appropriate.

## Safety, privacy and academic boundaries

KudzidzisAI should be used only with synthetic, de-identified or institutionally authorised demonstration material. Do not upload student names, student numbers, contact details, confidential assessment data or other personal information to an unapproved environment.

The application is not an AI detector, plagiarism adjudicator or automatic misconduct finding system. Its generated suggestions may be wrong, incomplete, biased or unsuitable for a particular discipline. A qualified academic remains responsible for the final assessment design, educational judgement, accessibility, fairness, privacy and institutional approval.

The ZIMCHE mapping and gap-checking features are aids to structured review. They do not constitute legal advice, accreditation advice or a certification of compliance. Current policies, standards and institutional requirements must be checked against authoritative sources.

## Technical direction

KudzidzisAI is a Vite/React/TypeScript prototype using TanStack Start, Supabase and server-side AI gateway patterns. The repository includes foundations for:

- authenticated assessment workflows;
- browser-side file and text handling;
- privacy and anonymisation checks;
- structured AI task processing;
- assessment variants and review stages;
- judgement-trail and governance-log generation;
- ZIMCHE-oriented mapping;
- sample questions and guided product tours; and
- text/WhatsApp-oriented output pathways.

These are prototype capabilities and architectural explorations. They do not establish production readiness, institutional security approval, assessment validity or educational effectiveness.

## Development

Requirements: Node.js and npm.

```sh
git clone https://github.com/wmchikwanha/kudzidzis-ai.git
cd kudzidzis-ai
npm install
npm run dev
```

For a local demonstration, use synthetic assessment material only and review the prototype’s privacy and governance boundaries before processing any content.

## Author

Walter M. Chikwanha · [ORCID 0000-0002-1822-2168](https://orcid.org/0000-0002-1822-2168)

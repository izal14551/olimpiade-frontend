# AGENTS.md — Frontend (Next.js) — Multi-Event Olympiad Platform

Guidance for AI agents (Claude Code, Codex, Cursor, etc.) working in the **frontend repository**. Read this entire file before changing any code. If an instruction from a human conflicts with this file, ask first.

> **How this file is organized.** The project rules below are written by us and live **outside** the `<!-- BEGIN:nextjs-agent-rules -->` and `<!-- BEGIN:nextjs-agent-upgrade -->` blocks at the bottom. `next dev` maintains those Next.js blocks automatically, so everything above them is preserved. Do not move our rules into those blocks.

## 1. Project Overview

A web application covering the full lifecycle of running an olympiad: event catalog, registration, invoicing, bank transfer proof upload, manual payment verification, question bank, CBT (50 questions, 90 minutes), scoring, ranking, and PDF certificates with QR verification.

- **Top-level business unit: EVENT.** Many events can run at the same time, and their data is logically separate.
- **MVP:** one organizer, many events. Multi-organizer support, essay/judge grading, a payment gateway, WhatsApp API, and bulk school registration are **not** part of the MVP. Do not implement them unless asked.
- **Payment:** bank transfer, proof upload, manual validation by the Finance Verifier. There is no bank integration.
- **This repo** is the Next.js public portal and participant-facing UI, consuming the Laravel backend API through the OpenAPI contract. The admin panel is **not** in Next.js; it uses Filament inside the separate backend repository.

## 2. Sources of Truth and Priority

1. Technical Blueprint v1.0 (PDF "Rancangan Sistem Olimpiade Multi-Event").
2. Frontend PRD (Next.js) in [`docs/PRD Frontend — Platform Olimpiade Multi-Event (Next.js).md`](<docs/PRD%20Frontend%20%E2%80%94%20Platform%20Olimpiade%20Multi-Event%20(Next.js).md>).
3. This file (sections 1–14).
4. The Next.js agent rules / upgrade blocks at the bottom of this file and `node_modules/next/dist/docs/`.

If two sources conflict, the lower number wins. If the code, the PRD, and the blueprint disagree, **stop and report it** instead of picking one yourself. Next.js guidelines describe framework conventions; they never override the absolute rules in section 4.

## 3. Stack

| Part         | Technology                                                   |
| ------------ | ------------------------------------------------------------ |
| Framework    | Next.js (App Router, version as installed in `package.json`) |
| UI Library   | React (version as installed in `package.json`)               |
| Language     | TypeScript                                                   |
| Styling      | Tailwind CSS                                                 |
| Server State | TanStack Query (when configured)                             |
| Auth         | Laravel Sanctum in SPA mode (`httpOnly` cookie + CSRF)       |
| API Contract | OpenAPI; TypeScript types generated from the backend OpenAPI |

Do not add frameworks, large libraries, or new services without human approval.

## 4. Absolute Rules (never violate)

Violating these rules is a critical bug, not a style issue.

1. **Authorization lives in the backend.** Every route is checked with `user_id` + `event_id`. Hiding a menu in the UI is not security.
2. **Event isolation.** All operational queries are scoped by `event_id`. An operator of event A must never touch event B.
3. **The answer key (`answer_key`) is never sent to the browser** before results are released, and never appears in a participant's question payload.
4. **The server owns the timer.** `deadline_at` is computed by the server. The frontend only displays a countdown.
5. **A screenshot is not a transfer confirmation.** A payment is marked paid only after the verifier matches the bank statement. A proof upload means status `pending`.
6. **Invoice approval uses a DB transaction + row-level lock.** There must be no double approval.
7. **Immutable snapshots:** amount and account on the invoice, identity in `registration_snapshots`, question versions in the package. Editing source data must never change historical data.
8. **Idempotent autosave** with `revision_no` and an idempotency key. A double submit yields exactly one finalization.
9. **Scores and rankings are not shown** until status is `finalized` and then `published`.
10. **Transfer proofs and identity documents must not have static public URLs.** Access goes through short-lived signed URLs.
11. **The certificate verification page** shows only minimum data (no full student ID number, no transfer data) and must mark revoked certificates.
12. **Never delete history** (cancelled registrations, rejected proofs, reconciliation cases). Mark their status instead.

## 5. Do Not Invent Business Decisions

The following have **not been decided by the organizing committee**. Do not guess, and do not hardcode numbers as fixed values:

event fees, payment deadlines, destination bank account, actual dates, refund policy, scoring formula (correct/wrong/blank), tie-breaker, certificate criteria, participant quota, concurrent load target, data retention policy.

Render all of them from **per-event configuration** returned by the backend API, use clear placeholders in mocks/UI prototypes, and record them as open questions in the pull request. Numbers in the blueprint labeled "example" are illustrative only.

## 6. Frontend Conventions (Next.js)

- **Scope:** The admin panel is **not** in Next.js; it uses Filament in the backend. This repo is only the public portal and the participant area.
- **Rendering strategy:** Public pages use SSR/ISR. The participant area and CBT are client-side.
- **Next.js version awareness:** Read the relevant guide in `node_modules/next/dist/docs/` before writing code, as this Next.js version has breaking changes from older conventions.
- **Central API client:** All API calls go through one central client (handling CSRF cookies/headers, uniform errors `{ code, message, fields, request_id }`). Response types come from the generated OpenAPI types, not hand-written ones.
- **Never store tokens in `localStorage`/`sessionStorage`.** Auth uses `httpOnly` cookies (Laravel Sanctum SPA mode).
- **CBT reliability:** Use a local autosave queue, retry with backoff, a clear save status indicator, and resume after refresh. Send `revision_no` and an idempotency key. Compute the countdown from `deadline_at` + the `server_time` offset.
- **Payment status honesty:** The frontend never says a participant has paid until the backend reports `confirmed`/`paid`. After proof upload, show `pending`.
- **XSS safety:** Sanitize HTML from the backend before rendering. Avoid `dangerouslySetInnerHTML`.
- **Localization & time zones:** UI text is in Indonesian, separated from components. Schedules always show a time zone label (e.g., WIB/WITA/WIT).
- **Accessibility & UI:** Status is shown as a badge with text, not color alone. Build mobile-first and keyboard accessible.
- **Uploads:** Validate file type (JPG/PNG/PDF) and size client-side before sending, and display signed URLs without caching or exposing static public paths.

## 7. Agent Workflow

1. **Understand first.** Read the relevant PRD section, `node_modules/next/dist/docs/`, and related code before writing.
2. **Plan small changes.** One task, one focused change. Avoid refactors nobody asked for.
3. **Write tests with the code.** Tests are required for critical behavior (see section 8).
4. **Run checks** (lint, typecheck, build, and tests) before declaring done.
5. **Report honestly.** State what was done, what was not, assumptions made, and open questions. Never claim checks or tests pass if they were not run.

### Common commands (adjust to `package.json` as scripts are added)

```bash
npm run lint
npx tsc --noEmit
npm run build
npm test                       # when unit/component tests are configured
npm run test:e2e               # Playwright, when configured
```

## 8. Testing: Required Scenarios

The following scenarios from the blueprint must be covered by automated tests. Name or annotate tests with their ID (e.g. `T-07`).

| ID   | Scenario                                                                  | Tested in              |
| ---- | ------------------------------------------------------------------------- | ---------------------- |
| T-01 | Student and high-school events run simultaneously, data stays separate    | Backend                |
| T-02 | A high-school participant registering for a student event is rejected     | Backend + FE (message) |
| T-03 | Proof upload → status pending, not paid                                   | Backend + FE           |
| T-04 | Proof does not match bank statement → correction/reject, reason recorded  | Backend + FE           |
| T-05 | Two admins approve the same invoice concurrently → only one transition    | Backend                |
| T-06 | Unpaid registrant accesses CBT → 403 with clear status                    | Backend + FE           |
| T-07 | Network drops mid-exam → saved answers restored, timer stays server-based | Backend + FE           |
| T-08 | Participant clicks submit twice → one finalization                        | Backend + FE           |
| T-09 | Question edited after attempts exist → old results keep the old version   | Backend                |
| T-10 | Ranking not final → not shown                                             | Backend + FE           |
| T-11 | Forged or revoked certificate QR → marked invalid/revoked                 | Backend + FE           |
| T-12 | Operator of event A accesses event B → denied                             | Backend                |

Priority when time is limited: **(1)** the payment flow is correct and auditable, **(2)** CBT is reliable on poor connections, **(3)** events and rankings never get mixed up.

## 9. Security and Data

- **Never** write secrets (API keys, passwords, `.env` contents, storage credentials) into code, logs, tests, or commits. Use environment variables (`NEXT_PUBLIC_*` only for non-sensitive public configuration).
- **Never** use real participant data for tests, mocks, seeds, or examples. Use fake data.
- **Never** write student ID numbers, transfer proof contents, or exam answers to browser console logs or client telemetry.
- **Never** expose `answer_key` or unfinalized/unpublished scores and rankings.

## 10. What Agents Must Not Do Without Human Approval

- Disable lint, TypeScript checks, tests, authorization checks, or security guards to make a build pass.
- Add new dependencies, replace the stack, or change the architecture.
- Change the business rules in section 4 or add features outside the MVP scope.
- Force push, write directly to the main branch, or change CI/CD and deployment configuration.
- Send any data to external services other than the configured backend API.

## 11. When to Ask

Stop and ask when:

- The PRD, blueprint, and code contradict each other.
- The task touches a business decision that has not been made (section 5).
- The change affects the API contract or the rules in section 4.
- A requirement is ambiguous and a wrong guess puts payments, exams, or results at risk.

For small, reversible doubts, proceed with the most conservative assumption and write the assumption down.

## 12. Commits and Pull Requests

- Small, focused commits with clear imperative messages (e.g. `feat(cbt): add idempotent autosave`).
- PR description includes: purpose, changes, test scenario IDs covered, assumptions, open questions, and how to test.
- API contract changes must keep generated TypeScript types in sync with the backend OpenAPI document.

## 13. Definition of Done

A task is done when:

- [ ] Behavior matches the Frontend PRD and does not violate section 4.
- [ ] Relevant tests exist and pass; related `T-xx` frontend scenarios are covered.
- [ ] Lint, type checks, build, and tests were run, and the results are reported.
- [ ] No secrets, real data, or sensitive log output in the change.
- [ ] Generated OpenAPI types and documentation are updated if the API contract changed.
- [ ] Assumptions and open questions are written down.

## 14. Short Glossary

- **Event:** one olympiad with its own audience, schedule, fee, question package, and results.
- **Registration:** one user's participation in one event (unique per `event_id` + `user_id`).
- **Invoice / Payment submission / Verification:** the bill, the uploaded transfer proof (versioned), and the verifier's decision.
- **Attempt:** one CBT try belonging to one registration in one session.
- **Snapshot:** a copy of historical data that does not change when its source is edited.
- **CBT:** Computer Based Test, an exam taken in the browser.

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

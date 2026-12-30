# AXIOM ZERO Mobile — Feature Parity Checklist (M0–M8)

Feature-parity reference: `agentic-ai-grievance-demo` (`origin/extensions` at `9af41e5`).  
Local runtime reference: `extensions` checkout at `53585aa` (7 UI-only commits behind; identical API).

Status legend: `TODO` | `IN_PROGRESS` | `DONE` | `BLOCKED`

---

## M1 — Mobile Foundation (`feat/foundation`)

| ID | Capability | API / Mechanism | Status |
| --- | --- | --- | --- |
| F01 | Vite + React + TS (strict) + Tailwind + Capacitor Android | Tooling | TODO |
| F02 | Centralized API client (`CapacitorHttp` native + Vite proxy) | `GET/POST/PATCH/PUT`, multipart, binary, timeouts, cancellation | TODO |
| F03 | Android Keystore-backed encrypted storage | Tokens, nonces, pending credentials, sensitive drafts | TODO |
| F04 | Origin-isolated dev endpoint config (`127.0.0.1:5050` / `10.0.2.2:5050`) | Debug-only cleartext | TODO |
| F05 | Navigation foundation + Android back button + network detection | `@capacitor/app`, `@capacitor/network` | TODO |
| F06 | Dev diagnostics: metadata, categories, departments | `/api/meta`, `/api/categories`, `/api/departments` | TODO |
| F07 | Test complaint submission + idempotency + recovery | `POST /api/grievances`, `POST /api/governance/recover` | TODO |
| F08 | Ticket retrieval + invalid token rejection | `GET /api/grievances/{id}` | TODO |
| F09 | Officer auth verification (session-scoped) | `GET /api/officer/me` | TODO |
| F10 | Audio & evidence photo upload compatibility probe | `POST /api/intake`, `POST /api/operations/grievances/{id}/evidence`, photo GET | TODO |
| F11 | Debug APK build | Gradle `assembleDebug` | TODO |

---

## M2 — Design System (`feat/design-system`)

16 core + 2 supporting reusable AXIOM ZERO mobile components (Button, Input/TextArea, ComplaintCard [citizen/officer separate contracts], StatusBadge [lifecycle vs derived], BottomNav [Citizen: Home / New Complaint / My Tickets / More; Officer: Overview / Queue / Operations / More], AppHeader, LanguageSelector [interface vs complaint language], SearchBar, LoadingSkeleton, ErrorMessage, ConfirmDialog, BottomSheet, FileUploadControl, VoiceRecorder, EmptyState, NotificationBanner, FilterChips, Timeline) + semantic design tokens (`#0F1F30` navy, `#1F6B56` emerald, `#EEF3F7` canvas, `#526579` muted for WCAG AA on canvas, `#924F04` dark amber on `#FEF3DC` amber-soft) + dev-only component showcase & 5 mobile visual previews. Status: `IN_PROGRESS`.

---

## M3 — Citizen Application (`feat/citizen`)

| Task ID | Feature | Web Source | API(s) | Status |
| --- | --- | --- | --- | --- |
| C01 | Citizen home | `index.html` | Keystore saved tickets + `GET /api/grievances/{id}` | `DONE` |
| C02 | Language selection (`en`/`mr`/`hi` UI + independent `en`/`mr`/`hi`/`mixed` complaint) | `index.html` | — | `DONE` |
| C03 | Text complaint submission (max 2000, explicit confirm) | `index.html` | `POST /api/intake/draft`, `POST /api/grievances` | `DONE` |
| C04 | Voice complaint submission (native `AxiomAudioPlugin`, audio upload, live Gemini STT) | `index.html` | `POST /api/intake` (multipart `audio`) | `DONE` *(human MR/HI/mixed speech & ≥30s soak pending)* |
| C05 | Draft review and D-08 correction protection | `index.html` | `POST /api/intake/draft`, `POST /api/grievances` | `DONE` |
| C06 | Location selection (editable taluka/locality, max 80, user-wins merge) | `index.html` | — (dynamic from intake/draft) | `DONE` |
| C07 | Submission confirmation (`triage_pending` safe, storage-failure safe) | `index.html` | `POST /api/grievances` | `DONE` |
| C08 | Ticket tracking (saved history, search, filter chips, manual ID+token lookup) | `index.html` | `GET /api/grievances/{id}` | `DONE` |
| C09 | Ticket details and backend-only timeline (null `category_id`/`department_id` safe) | `index.html` | `GET /api/grievances/{id}` | `DONE` |
| C10 | Confirm resolution (strictly via `allowed_citizen_transitions`) | `index.html` | `POST /api/grievances/{id}/confirm` | `DONE` |
| C11 | Dispute / reopen resolution with reason (`409` & timeout reconciled) | `index.html` | `POST /api/grievances/{id}/dispute` | `DONE` |
| C12 | Ticket history & access recovery | `index.html` + `governance.js` | Keystore + `POST /api/governance/recover` | `IN_PROGRESS` *(saved history, local removal & API client recovery done; citizen E05 recovery UI deferred to M5 E05)* |

---

## M4 — Officer Application (`feat/officer`)

| Task ID | Feature | Web Source | API(s) | Status |
| --- | --- | --- | --- | --- |
| O01 | Officer authentication | `console.html` | `GET /api/officer/me` | TODO |
| O02 | Dashboard | `console.html` | `GET /api/console/summary` | TODO |
| O03 | Complaint queue (preserving existing filtering & ordering: newest live tickets first, status, queue, SLA alert, group, priority, origin) | `console.html` | `GET /api/queue`, `GET /api/grievances/history` | TODO |
| O04 | Search and filters (exact web parity) | `console.html` | `GET /api/queue?...` | TODO |
| O05 | Complaint details | `console.html` | `GET /api/grievances/{id}` | TODO |
| O06 | Manual triage | `console.html` | `PATCH /api/grievances/{id}/assign` (`category_id`) | TODO |
| O07 | Assignment | `console.html` | `PATCH /api/grievances/{id}/assign` | TODO |
| O08 | Resolution and reopening | `console.html` | `PATCH /api/grievances/{id}/status` | TODO |
| O09 | Duplicate incident groups | `console.html` | `GET /api/console/groups` | TODO |
| O10 | Group approval and splitting | `console.html` | `PATCH /api/groups/{id}` | TODO |
| O11 | SLA monitoring | `console.html` | `GET /api/console/overdue` | TODO |
| O12 | Work orders | `console.html` | `GET /api/console/work-orders`, `POST /api/work-orders` | TODO |
| O13 | Audit records | `console.html` | `GET /api/audit-logs` | TODO |

---

## M5 — Seven Extensions (Independent Modules)

| Extension | Functionality | Web Source | Primary API Prefix | Status |
| --- | --- | --- | --- | --- |
| E01 | Dynamic policy engine: **four-CSV policy activation**, **advanced raw JSON policy activation**, policy validation & activation feedback, version listing, dynamic intake schema & follow-up supplement answers | `governance.js` | `/api/governance/*` | TODO |
| E02 | Prompt injection protection & safety indicators (metadata only; never raw attack text) | `intelligence.js` | `/api/intelligence/grievances/{id}/security-events` | TODO |
| E03 | Interdepartmental task management (CRUD, dependencies, transfers, unfreeze rules) | `operations.js` | `/api/operations/*` | TODO |
| E04 | Photo evidence and verification (all existing modes: `officer_note` and paired `before_after`, photo GET, second-person review rule) | `operations.js` | `/api/operations/*` | TODO |
| E05 | Offline drafts and synchronization (drafts save/load, safe retry with `Idempotency-Key`, secure `recovery_nonce` lost-reply recovery, reminders) | `governance.js`, `intelligence.js` | `/api/governance/drafts*`, `/recover`, `/reminders` | TODO |
| E06 | Recurring grievance hotspots (detect, list, approve/dismiss review) | `intelligence.js` | `/api/intelligence/hotspots*` | TODO |
| E07 | Escalation intelligence (timeline, reminders, **authorized simulation clock controls** in appropriate demo environments via `POST /api/governance/clock/advance`) | `intelligence.js`, `governance.js` | `/api/intelligence/grievances/{id}/escalations`, `/api/governance/clock/advance` | TODO |

### Known Backend Compatibility Gaps (Document Only — No Backend Edit)
- **Citizen `missing_fields` omission:** `serialize_citizen_ticket()` omits `missing_fields` and `missing_fields_json`. Mobile UI **must not** fabricate missing questions or assume the category schema alone identifies which follow-up questions remain unanswered after reopening a ticket.
- **No public extension discovery endpoint:** `/api/{module}/status` and `/api/{module}/panel` require officer authentication.
- **E05 replay omits `access_token`:** Token recovery requires `POST /api/governance/recover` with `{ idempotency_key, recovery_nonce }`.

---

## M6–M8

- **M6 (`feat/mobile-polish`):** Android back-button polish, keyboard-safe layouts, safe areas/cutouts, camera/gallery/mic permissions UX, backgrounding/resuming, network recovery, draft preservation, responsive layouts, Marathi/Hindi Devanagari font rendering, accessibility, app icon, splash screen, perf. `TODO`.
- **M7 (`feat/testing`):** Unit, integration, system, cross-platform sync, failure/timeout/retry, feature parity, physical device matrix + all 8 critical acceptance gates. `TODO`.
- **M8 (`main` release):** Signed APK, versioning, install/upgrade test, release & recovery docs. `TODO`.

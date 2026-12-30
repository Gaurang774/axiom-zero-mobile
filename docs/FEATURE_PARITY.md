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

Reusable AXIOM ZERO mobile components (Buttons, Inputs, Complaint cards, Status badges, Bottom navigation, Headers, Language selector, Search bars, Loading skeletons, Error messages, Confirmation dialogs, Bottom sheets, File upload controls, Voice recorder, Empty states, Notification banners). Status: `TODO`.

---

## M3 — Citizen Application (`feat/citizen`)

| Task ID | Feature | Web Source | API(s) | Status |
| --- | --- | --- | --- | --- |
| C01 | Citizen home | `index.html` | `/api/meta` | TODO |
| C02 | Language selection (`en`/`mr`/`hi`/`mixed`) | `index.html` | — | TODO |
| C03 | Text complaint submission | `index.html` | `POST /api/intake`, `POST /api/grievances` | TODO |
| C04 | Voice complaint submission | `index.html` | `POST /api/intake` (multipart `audio`) | TODO |
| C05 | Draft review and correction | `index.html` | `POST /api/intake/draft` | TODO |
| C06 | Location selection (taluka/locality) | `index.html` | — (dynamic from intake/draft) | TODO |
| C07 | Submission confirmation (`triage_pending` safe) | `index.html` | `POST /api/grievances` | TODO |
| C08 | Ticket tracking | `index.html` | `GET /api/grievances/{id}` | TODO |
| C09 | Ticket details and timeline | `index.html` | `GET /api/grievances/{id}` | TODO |
| C10 | Confirm resolution | `index.html` | `POST /api/grievances/{id}/confirm` | TODO |
| C11 | Dispute resolution | `index.html` | `POST /api/grievances/{id}/dispute` | TODO |
| C12 | Ticket history & access recovery | `index.html` + `governance.js` | Keystore + `POST /api/governance/recover` | TODO |

---

## M4 — Officer Application (`feat/officer`)

| Task ID | Feature | Web Source | API(s) | Status |
| --- | --- | --- | --- | --- |
| O01 | Officer authentication | `console.html` | `GET /api/officer/me` | TODO |
| O02 | Dashboard | `console.html` | `GET /api/console/summary` | TODO |
| O03 | Complaint queue | `console.html` | `GET /api/queue`, `GET /api/grievances/history` | TODO |
| O04 | Search and filters | `console.html` | `GET /api/queue?...` | TODO |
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
| E01 | Dynamic policy engine | `governance.js` | `/api/governance/*` | TODO |
| E02 | Prompt injection protection & safety indicators | `intelligence.js` | `/api/intelligence/grievances/{id}/security-events` | TODO |
| E03 | Interdepartmental task management | `operations.js` | `/api/operations/*` | TODO |
| E04 | Photo evidence and verification | `operations.js` | `/api/operations/*` | TODO |
| E05 | Offline drafts and synchronization | `governance.js`, `intelligence.js` | `/api/governance/drafts*`, `/recover`, `/reminders` | TODO |
| E06 | Recurring grievance hotspots | `intelligence.js` | `/api/intelligence/hotspots*` | TODO |
| E07 | Escalation intelligence | `intelligence.js` | `/api/intelligence/grievances/{id}/escalations` | TODO |

---

## M6–M8

- **M6 (`feat/mobile-polish`):** Android back-button polish, keyboard-safe layouts, safe areas/cutouts, camera/gallery/mic permissions UX, backgrounding/resuming, network recovery, draft preservation, responsive layouts, Marathi/Hindi Devanagari font rendering, accessibility, app icon, splash screen, perf. `TODO`.
- **M7 (`feat/testing`):** Unit, integration, system, cross-platform sync, failure/timeout/retry, feature parity, physical device matrix + all 8 critical acceptance gates. `TODO`.
- **M8 (`main` release):** Signed APK, versioning, install/upgrade test, release & recovery docs. `TODO`.

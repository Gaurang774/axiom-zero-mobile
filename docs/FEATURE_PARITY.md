# AXIOM ZERO Mobile — Feature Parity Checklist (M0)

Tracks every feature from `/home/denizuh/git/agentic-ai-grievance-demo` (`extensions` branch at `9af41e5`) so nothing is dropped during the Capacitor mobile conversion.

Status legend: `TODO` | `IN_PROGRESS` | `DONE` | `BLOCKED`

---

## Citizen Application (`index.html` → `src/citizen/`)

| Feature | Web Source | API(s) | Mobile Phase | Status |
|---|---|---|---|---|
| Load runtime metadata & extension availability | `index.html`, `loader.js` | `GET /api/meta`, `GET /api/{mod}/panel` | M1 | TODO |
| Configurable laptop server URL | *(new for mobile)* | — | M1 | TODO |
| Multilingual complaint intake | `index.html` | `POST /api/intake` | M2 | TODO |
| Voice recording (`MediaRecorder` / `getUserMedia`) | `index.html` | `POST /api/intake` | M2 | TODO |
| Draft review & correction | `index.html` | `POST /api/intake/draft` | M2 | TODO |
| Complaint submission (with `Idempotency-Key`) | `index.html` | `POST /api/grievances` | M1/M2 | TODO |
| Ticket tracking (per-ticket `X-Ticket-Token`) | `index.html` | `GET /api/grievances/{id}` | M2 | TODO |
| Confirm resolution | `index.html` | `POST /api/grievances/{id}/confirm` | M2 | TODO |
| Dispute resolution | `index.html` | `POST /api/grievances/{id}/dispute` | M2 | TODO |
| Offline/local draft saving (`ticketTokens` parity) | `index.html` + `localStorage` | `POST /api/governance/drafts` (if enabled) | M2 | TODO |
| Navigation to Officer view | `index.html` (`/console`) | — | M5 | TODO |

---

## Officer Application (`console.html` → `src/officer/`)

| Feature | Web Source | API(s) | Mobile Phase | Status |
|---|---|---|---|---|
| Officer token sign-in & verification | `console.html` (`officerToken`, `officerId`) | `GET /api/officer/me` | M3 | TODO |
| Summary dashboard | `console.html` | `GET /api/console/summary` | M3 | TODO |
| Complaint queue & history | `console.html` | `GET /api/queue`, `GET /api/grievances/history` | M3 | TODO |
| Assign complaint | `console.html` | `PATCH /api/grievances/{id}/assign` | M3 | TODO |
| Update status / resolution | `console.html` | `PATCH /api/grievances/{id}/status` | M3 | TODO |
| Duplicate groups (Bucket B) | `console.html` | `GET /api/console/groups`, `PATCH /api/groups/{id}` | M3 | TODO |
| SLA / overdue monitoring | `console.html` | `GET /api/console/overdue` | M3 | TODO |
| Work orders | `console.html` | `GET /api/console/work-orders`, `POST /api/work-orders` | M3 | TODO |
| Audit history | `console.html` | `GET /api/audit-logs` | M3 | TODO |
| Dynamic categories lookup | `console.html` | `GET /api/categories`, `GET /api/departments` | M3 | TODO |
| Benchmark helper | `console.html` | `POST /api/bench` | M4 (optional) | TODO |

---

## Extensions (`extensions/` JS → `src/extensions/`)

| Module | Web Source | Key Features | Mobile Phase | Status |
|---|---|---|---|---|
| Loader / Feature flags | `loader.js` | Enable/disable modules cleanly against `main` vs `extensions` backends | M4 | TODO |
| Governance (E01) | `governance.js` | Drafts, recovery, policy list & activation, intake schema, supplements, clock advance | M4 | TODO |
| Operations (E03, E04) | `operations.js` | Tasks CRUD, dependencies, transfers; Evidence upload, photo viewer, officer review | M4 | TODO |
| Intelligence | `intelligence.js` | Security/injection events, hotspot detection & review, escalations, reminders | M4 | TODO |

---

## Mobile-Specific Requirements (M5 & M6)

| Item | Phase | Status |
|---|---|---|
| Bottom navigation between Citizen / Officer / Settings | M5 | TODO |
| Touch-friendly cards & buttons, small-screen layout | M5 | TODO |
| Soft-keyboard safe scrolling & input focus handling | M5 | TODO |
| Android microphone & camera runtime permissions | M5 | TODO |
| Loading, offline & network error states | M5 | TODO |
| Unit, integration & E2E tests | M6 | TODO |
| Physical Android device test over Wi-Fi | M6 | TODO |
| Signed APK build | M6 | TODO |

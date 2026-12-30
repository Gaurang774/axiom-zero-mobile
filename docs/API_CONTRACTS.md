# AXIOM ZERO Mobile — API Contracts (M0 Audit)

**Source:** Read-only extraction from `/home/denizuh/git/agentic-ai-grievance-demo` (`extensions` branch at `9af41e5`).

---

## 1. Authentication & Required Headers

| Header | Scope | Notes |
|---|---|---|
| `X-Ticket-Token` | Citizen ticket routes (`GET /api/grievances/{id}`, `/confirm`, `/dispute`) | Per-ticket token stored client-side in `localStorage["ticketTokens"]`. Officer token also accepted where documented by `AGENTS.md`. |
| `X-Officer-Token` | All officer console, audit, queue, group, work-order, and extension officer routes | Stored client-side in `localStorage["officerToken"]`. Returns `401` if missing/invalid. |
| `Idempotency-Key` | `POST /api/grievances` (optional header or `idempotency_key` body field) | Prevents duplicate grievance submissions on retries. |

---

## 2. Core Endpoints (`src/demo_zero/web.py`)

### Metadata & Reference (Dynamic CSV-backed)
| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/meta` | Active metadata & config flags |
| `GET` | `/api/categories` | Dynamic categories from `grievance_category_master.csv` |
| `GET` | `/api/departments` | Dynamic departments from `department_directory.csv` |

### Citizen Intake & Tracking
| Method | Path | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/intake` | Public | Multilingual intake / audio draft processing |
| `POST` | `/api/intake/draft` | Public | Alias for `/api/intake` |
| `POST` | `/api/grievances` | Public (`Idempotency-Key` optional) | Submit grievance |
| `GET` | `/api/grievances/<grievance_id>` | `X-Ticket-Token` or `X-Officer-Token` | Track single ticket |
| `POST` | `/api/grievances/<grievance_id>/confirm` | `X-Ticket-Token` or `X-Officer-Token` | Citizen confirms resolution |
| `POST` | `/api/grievances/<grievance_id>/dispute` | `X-Ticket-Token` or `X-Officer-Token` | Citizen disputes resolution |

### Officer Console & Operations
| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/officer/me` | `X-Officer-Token` | Verify officer token & identity |
| `GET` | `/api/console/summary` | `X-Officer-Token` | Dashboard summary metrics |
| `GET` | `/api/console/groups` | `X-Officer-Token` | Duplicate / Bucket B groups |
| `GET` | `/api/console/work-orders` | `X-Officer-Token` | Work orders list |
| `GET` | `/api/console/overdue` | `X-Officer-Token` | Overdue SLA tickets |
| `GET` | `/api/grievances` | `X-Officer-Token` | Ticket queue |
| `GET` | `/api/queue` | `X-Officer-Token` | Alias for `/api/grievances` |
| `GET` | `/api/grievances/history` | `X-Officer-Token` | Historical grievances |
| `PATCH` | `/api/grievances/<grievance_id>/assign` | `X-Officer-Token` | Assign ticket |
| `PATCH` | `/api/grievances/<grievance_id>/status` | `X-Officer-Token` | Update ticket status |
| `PATCH` | `/api/groups/<group_id>` | `X-Officer-Token` | Update duplicate group |
| `POST` | `/api/work-orders` | `X-Officer-Token` | Create work order |
| `GET` | `/api/audits` | `X-Officer-Token` | Audit log entries |
| `GET` | `/api/audit-logs` | `X-Officer-Token` | Alias for `/api/audits` |
| `POST` | `/api/bench` | `X-Officer-Token` | Latency / benchmark helper |

---

## 3. Extension Endpoints (`extensions` branch only)

All extension blueprints follow `/api/<module>/...` (`governance`, `operations`, `intelligence`). Each module exposes:
- `GET /api/<module>/status` (officer auth) — feature flag status
- `GET /api/<module>/panel` — panel configuration/availability

### Governance (`/api/governance`)
| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/governance/drafts` | Save/create governance draft |
| `GET` | `/api/governance/drafts/<draft_id>` | Fetch draft |
| `POST` | `/api/governance/recover` | Recover draft state |
| `GET` | `/api/governance/policies` | List policies (E01) |
| `POST` | `/api/governance/policies/activate` | Activate policy (E01) |
| `GET` | `/api/governance/intake/schema` | Dynamic intake schema |
| `POST` | `/api/governance/grievances/<grievance_id>/supplement` | Submit supplemental info |
| `POST` | `/api/governance/clock/advance` | Advance synthetic/test clock |

### Operations (`/api/operations`)
| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/operations/grievances/<grievance_id>/tasks` | List tasks (E03) |
| `POST` | `/api/operations/grievances/<grievance_id>/tasks` | Create task (E03) |
| `PATCH` | `/api/operations/tasks/<task_id>/status` | Update task status (E03) |
| `PUT` | `/api/operations/tasks/<task_id>/dependencies` | Set task dependencies (E03) |
| `POST` | `/api/operations/tasks/<task_id>/transfer` | Transfer task (E03) |
| `GET` | `/api/operations/grievances/<grievance_id>/evidence` | List evidence (E04) |
| `POST` | `/api/operations/grievances/<grievance_id>/evidence` | Upload evidence (E04) |
| `POST` | `/api/operations/evidence/<submission_id>/review` | Review evidence (E04) |
| `GET` | `/api/operations/evidence/<submission_id>/photo/<side>` | Fetch evidence photo (E04) |

### Intelligence (`/api/intelligence`)
| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/intelligence/grievances/<grievance_id>/security-events` | Security/injection events |
| `POST` | `/api/intelligence/hotspots/detect` | Run hotspot detection |
| `GET` | `/api/intelligence/hotspots` | List hotspot proposals |
| `POST` | `/api/intelligence/hotspots/<proposal_id>/review` | Review hotspot proposal |
| `GET` | `/api/intelligence/grievances/<grievance_id>/escalations` | Ticket escalations |
| `GET` | `/api/intelligence/grievances/<grievance_id>/reminders` | Ticket reminders |

---

## 4. Compatibility Requirements for Mobile Client
- **Do not hardcode** category IDs, department IDs, talukas, or localities — always load from `/api/categories` and `/api/departments`.
- **Never expose** officer tokens or raw ticket tokens in logs or screenshots.
- **CORS / Network:** Mobile client requires either:
  - A Vite dev proxy during browser development, or
  - Laptop server bound to `0.0.0.0` (or reverse proxy) with `Access-Control-Allow-Origin` and `Access-Control-Allow-Headers: Content-Type, X-Ticket-Token, X-Officer-Token, Idempotency-Key` for physical Android APK access over Wi-Fi.

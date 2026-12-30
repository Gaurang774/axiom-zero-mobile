# AXIOM ZERO Mobile

Official **citizen-only** Android application for the AXIOM ZERO grievance redressal platform, built with Vite, React, TypeScript (strict), Tailwind CSS, and Capacitor Android.

> **Scope (`ADR-016`):** The officer console (`O01–O13`, policy administration, interdepartmental tasks, field evidence review, hotspots, and escalation clock) remains **exclusively on the existing website** (`agentic-ai-grievance-demo`). The mobile app handles public and citizen-authenticated workflows only (`X-Ticket-Token`).

## Architecture & Tech Stack

- **UI & Build:** Vite, React 19, TypeScript (strict), Tailwind CSS (bundled locally)
- **Native Runtime:** Capacitor 9 Android (`CapacitorHttp` native transport, zero backend CORS changes)
- **Voice Capture:** Zero-dependency local Capacitor plugin (`AxiomAudioPlugin.java`, Android `MediaRecorder` `audio/mp4` + `MediaPlayer`, app-private cache cleanup)
- **Secure Storage:** Android Keystore-backed encrypted storage (`@aparajita/capacitor-secure-storage`) for ticket access tokens, pending E05 submission credentials, and unsent drafts (memory-only fallback if unavailable; never plaintext)
- **Testing:** Vitest + React Testing Library

## Development Connectivity

- **Physical Android device (primary):** USB with `adb reverse tcp:5050 tcp:5050` → `http://127.0.0.1:5050`
- **Android emulator:** `http://10.0.2.2:5050`
- **Release builds:** HTTPS only (`cleartextTrafficPermitted="false"`), no debug diagnostics or dev endpoint controls

## Commands

```bash
npm install
npm run typecheck      # Strict TypeScript check
npm test               # Vitest unit & component suite
npm run build          # Production web bundle (tree-shakes dev tools)
npm run cap:debug      # Debug web build + Capacitor Android sync
cd android && ./gradlew assembleDebug
```

## Roadmap & Branch Strategy

- `main`: Stable releases
- `develop`: Integration branch
- `feat/*`: One active phase branch at a time
- Existing milestone numbering `M0–M8` is preserved (`M4 Officer Application` is marked `OUT_OF_SCOPE — Website Only`; no `feat/officer` branch).

## Project Memory & Governance

- [AGENTS.md](AGENTS.md) — Permanent rules, read-only backend boundary & Perlica workflow
- [PROGRESS.md](PROGRESS.md) — Completed phases, verification status & tracked follow-ups
- [DECISIONS.md](DECISIONS.md) — Architecture Decision Records (`ADR-001`–`ADR-016`)
- [docs/FEATURE_PARITY.md](docs/FEATURE_PARITY.md) — Source-verified citizen parity & `E01–E07` audit matrix
- [docs/API_CONTRACTS.md](docs/API_CONTRACTS.md) — Backend API contracts
- [docs/BASELINE.md](docs/BASELINE.md) — Read-only backend baseline references

The backend repository (`agentic-ai-grievance-demo`) is **strictly read-only** under this project scope.

# AXIOM ZERO Mobile — Progress Tracker

## Current State

- **Active Phase:** M0 (Baseline & Documentation) — completing on `develop` before starting M1 (`feat/foundation`)
- **Next Phase:** M1 — Mobile Foundation (debug APK)
- **Approved Stack:** Vite, React, TypeScript (strict), Tailwind CSS (local), Capacitor Android, Capacitor native HTTP, Android Keystore-backed storage, Vitest, React Testing Library

## Phase Summary (M0–M8)

| Phase | Branch | Status | Notes |
| --- | --- | --- | --- |
| M0 | `develop` | `IN_PROGRESS` | Reconciling baseline against verified backend commits (`53585aa` local vs `9af41e5` `origin/extensions`), creating memory docs, capturing sanitized screenshots |
| M1 | `feat/foundation` | `TODO` | Foundation shell, API client, Keystore storage, native HTTP, diagnostics, debug APK |
| M2 | `feat/design-system` | `TODO` | 16 reusable AXIOM ZERO mobile components |
| M3 | `feat/citizen` | `TODO` | C01–C12 citizen workflow |
| M4 | `feat/officer` | `TODO` | O01–O13 officer workflow |
| M5 | `feat/ext-e01`..`e07` | `TODO` | 7 independent extension modules |
| M6 | `feat/mobile-polish` | `TODO` | Back button, keyboard insets, permissions, Marathi/Hindi fonts, icon/splash |
| M7 | `feat/testing` | `TODO` | Full unit, integration, system, sync, failure, parity tests |
| M8 | `main` | `TODO` | Signed release APK & release docs |

## Active Blockers & Risks

1. **JDK compatibility:** Only JDK 26.0.1 is currently installed globally; Capacitor/Gradle/AGP typically require JDK 17 or JDK 21. Must verify during M1 setup without uninstalling JDK 26 or altering global Java settings unnecessarily.
2. **Android SDK platform / `ANDROID_HOME`:** Local SDK has `platforms/android-37.0` and `build-tools/36.0.0` with `cmdline-tools` empty and `ANDROID_HOME` unset. Verify exact SDK platform/build-tools required by generated Capacitor Android project.
3. **Physical device:** No Android device is attached via `adb devices` at M0 time. All independent build, unit, and isolated live-backend tests will run first; physical-device items will be marked `NOT TESTED` until connected.
4. **Backend host binding:** Backend `web.py` binds to `127.0.0.1` without CORS headers. Solved for M1 development via USB `adb reverse tcp:5050 tcp:5050`, Capacitor native HTTP, and Vite dev proxy (no backend edits).
5. **Voice transcription in isolated test mode:** `POST /api/intake` with audio requires `GEMINI_API_KEY` or `SARVAM_API_KEY` on the backend; without keys it returns `400` (`"GEMINI_API_KEY is required for voice note transcription."`). Multipart transport can still be verified separately from live STT.
6. **Known backend contract gap:** `serialize_citizen_ticket()` omits `missing_fields` / `missing_fields_json` (affects E01 follow-up prompts on reopened tickets; documented only, no backend edit).

## Completed Tasks

- Read-only audit of backend Git ancestry (`53585aa` is **7 commits behind** `origin/extensions` at `9af41e5`; all 7 commits are UI-only changes in `governance.js` and `console.html`, zero Python/API changes).
- Verified actual Flask route implementations (`web.py`, `extensions/http.py`, `extensions/governance/routes.py`, `extensions/governance/idempotency.py`, `extensions/intelligence/routes.py`, `config.py`).
- Captured sanitized M0 baseline screenshots using an isolated temporary SQLite DB and deterministic local stub classifier (zero external APIs, zero edits to backend repo).
- Created `develop` branch from `main` (`ae8ed9b`).

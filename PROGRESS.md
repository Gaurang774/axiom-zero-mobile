# AXIOM ZERO Mobile — Progress Tracker

## Current State

- **Completed Phases:** M0 (on `develop`) and M1 implementation/automated/isolated-live verification (on `feat/foundation`)
- **Physical Device Status:** **NOT TESTED** — no Android device connected via `adb devices`
- **Next Step:** User review, physical-device verification of `app-debug.apk`, then approval to merge `feat/foundation` → `develop` and begin M2 (`feat/design-system`)

## Phase Summary (M0–M8)

| Phase | Branch | Status | Notes |
| --- | --- | --- | --- |
| M0 | `develop` (`202ec43`) | `DONE` | Reconciled baseline (`53585aa` local vs `9af41e5` `origin/extensions`), source-verified API contracts, M0–M8 parity checklist, memory docs, sanitized screenshots |
| M1 | `feat/foundation` | `IMPLEMENTED_PENDING_DEVICE` | Vite + React + TS (strict) + Tailwind + Capacitor 9.2.1 Android + Keystore storage + native HTTP + debug APK built (`4,877,239` bytes) |
| M2 | `feat/design-system` | `TODO` | Do not start until user approves M1 |
| M3 | `feat/citizen` | `TODO` | C01–C12 citizen workflow |
| M4 | `feat/officer` | `TODO` | O01–O13 officer workflow |
| M5 | `feat/ext-e01`..`e07` | `TODO` | 7 independent extension modules |
| M6 | `feat/mobile-polish` | `TODO` | Back button, keyboard insets, permissions, Marathi/Hindi fonts, icon/splash |
| M7 | `feat/testing` | `TODO` | Full unit, integration, system, sync, failure, parity tests |
| M8 | `main` | `TODO` | Signed release APK & release docs |

## Verified Toolchain & Dependency Versions (M1)

| Tool / Package | Exact Version |
| --- | --- |
| Node.js / npm | `24.16.0` / `12.2.3` |
| JDK (global, unchanged) | `26.0.1` |
| Gradle wrapper / AGP | `9.8.2` / `9.4.1` |
| Android SDK compile / target / min | `37` / `37` / `26` (`build-tools 36.0.0`) |
| `@capacitor/core`, `@capacitor/android`, `@capacitor/cli` | `^9.2.1` (`package-lock.json` locked) |
| `@aparajita/capacitor-secure-storage` | `^9.0.0` (Android Keystore-backed) |
| `@capacitor/app`, `@capacitor/network`, `@capacitor/preferences` | `^9.0.3` |
| `react` / `react-dom` | `^19.3.1` |
| `vite` / `tailwindcss` / `@tailwindcss/vite` | `^8.4.6` / `^4.3.5` / `^4.3.5` |
| `typescript` / `vitest` / `@testing-library/react` | `^5.8.0` / `^5.1.2` / `^16.3.3` |

## M1 Verification Status

- **Automated Checks (`PASS`):**
  - `npm run typecheck` (`tsc --noEmit`): `PASS`
  - `npm test` (`vitest run`): `PASS` (4 files, 12/12 tests)
  - `npm run build` (production bundle): `PASS` (diagnostics UI stripped; `251.06 kB` vs `265.51 kB` dev bundle)
  - `npm run cap:debug` (`vite build --mode development` + `cap sync android`): `PASS`
  - Gradle `assembleDebug`: `PASS` (`BUILD SUCCESSFUL`, `app-debug.apk` = `4,877,239` bytes)
- **Live Isolated Backend Checks (`http://127.0.0.1:5055`, synthetic CSV DB, stub classifier, E01–E07 ON):**
  - Health & reference (`/api/meta`, `/categories`, `/departments`, `/console/summary`): `PASS`
  - Grievance submit (`POST /api/grievances`): `PASS` (`201`)
  - E05 idempotent replay (no duplicate, `access_token` omitted): `PASS` (`200`)
  - E05 conflict with modified payload: `PASS` (`409`)
  - E05 lost-response recovery (bad nonce `403`, valid nonce `200`, old token invalidated `401`, new token `200`): `PASS`
  - Invalid ticket token rejection: `PASS` (`401`)
  - Officer queue sync (unauth `401`, auth `200`, submitted ticket visible): `PASS`
  - Officer allowed status update reflected on citizen GET + no officer fields leaked: `PASS`
  - Manual triage hold (`triage_pending=true`, `category=null`, `department=null`): `PASS`
  - Officer-only `/api/operations/status`: `PASS` (`401` unauth, `200` auth)
  - Audio multipart transport (`POST /api/intake`): `BLOCKED` for live STT (no `GEMINI_API_KEY`/`SARVAM_API_KEY` in isolated mode; multipart parsed and returned expected `400`)
  - E04 evidence photo multipart upload + binary GET (`Cache-Control: no-store`, exact byte match) + second-person review (`403` self / `200` peer): `PASS`
- **Physical Android Device Checks:** `NOT TESTED` (no device connected via `adb devices`).

## Active Blockers & Limitations

1. **Physical Android device required** to execute on-device APK install, native `CapacitorHttp` multipart upload, hardware back-button, and `Android Keystore` runtime checks over `adb reverse tcp:5050 tcp:5050`.
2. **Live STT audio transcription** requires `GEMINI_API_KEY` or `SARVAM_API_KEY` on the backend (intentionally disabled in isolated test server).
3. **Production dist note:** `10.0.2.2` remains as a literal inside the `ALLOWED_DEV_HTTP_HOSTS` guard in `src/config/env.ts` (unreachable when `devMode` is `false`; diagnostics UI components are fully tree-shaken out of production `dist/`).
4. **Known backend gap:** `serialize_citizen_ticket()` omits `missing_fields` / `missing_fields_json`.
5. **Known `npm audit` note:** 2 high severity advisories reported by npm during install (review before M8 release).

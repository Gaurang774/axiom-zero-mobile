# AXIOM ZERO Mobile — Progress Tracker

## Current State

- **Active Branch:** `feat/design-system` (includes M2 + M2.1 visual refinements & full-screen device previews)
- **Completed Phases:** M0 (`develop`), M1 / M1.1 (`develop`), **M2 + M2.1 Design System** (`feat/design-system`, pending final visual sign-off)
- **Next Step:** User final visual sign-off on full-screen M2.1 screenshots before merging `feat/design-system` → `develop` and starting M3. Do **not** begin M3 yet.

## Phase Summary (M0–M8)

| Phase | Branch | Status | Notes |
| --- | --- | --- | --- |
| M0 | `develop` (`202ec43`) | `DONE` | Baseline (`53585aa` local vs `9af41e5` `origin/extensions`), API contracts, M0–M8 parity, memory docs, sanitized screenshots |
| M1 / M1.1 | `develop` (`4240d25`) | `DONE` | Foundation, Keystore storage, native HTTP, 3 physical-device defects fixed, verified on `CPH2661` (`f709a472`) |
| M2 / M2.1 | `feat/design-system` | `DONE_PENDING_REVIEW` | Semantic tokens, 16 core + 2 supporting components, icons, `formatHumanDate`, compact `LanguageSelector`, `Search complaints`, full-screen production previews, 7 clean full-screen device screenshots |
| M3–M8 | — | `TODO` | Citizen C01–C12, Officer O01–O13, Extensions E01–E07, Mobile polish, Complete testing, Signed release APK |

## Tracked Outstanding Verification Follow-Ups (Not Yet Passed)

1. **Live voice transcription verification (target: M3):** `POST /api/intake` multipart WAV transport parsed cleanly (`HTTP 400` missing `GEMINI_API_KEY` on isolated server), but real STT transcription with a configured provider key is `BLOCKED` / pending M3.
2. **Physical-device E05 replay & lost-response recovery with `VITE_EXT_E05=true` (target: before completing M5 E05):** Verified backend-only against isolated `5055` and fail-safe blocked on-device when `VITE_EXT_E05=false`; full on-device run with E05 enabled is `NOT TESTED`.
3. **Development dependency advisory remediation (target: before M8 release):** `npm audit --omit=dev` has `0` vulnerabilities, while dev-only `jsdom` → `parse5` carries 2 high-severity advisories (`GHSA-wp8c-jm64-5g84`).
4. **Network connectivity detection during USB reconnection (target: M6):** `@capacitor/network` briefly reported `OFFLINE` during USB re-enumeration while using `adb reverse`.
5. **Real browser console UI verification of mobile-created complaints (target: cross-platform testing / M7):** Queue appearance was verified via `/api/queue` API; visual verification inside the rendered `/console` browser UI remains pending.

## M2.1 Verification Summary

- **Automated:**
  - `npm run typecheck`: `PASS` (0 errors)
  - `npm test`: `PASS` (6 files, **25/25 tests** — includes `formatHumanDate` tests)
  - `npm run build` (prod): `PASS` (`251.20 kB`, **`0` preview/showcase/diagnostics UI strings**)
  - `npm run cap:debug` + `gradlew.bat assembleDebug`: `PASS` (`BUILD SUCCESSFUL in 18s`, `app-debug.apk` = `4,991,950` bytes)
- **Physical Android Device (`CPH2661` / `f709a472` — full-screen production layouts):**
  - Clean full-screen captures (`docs/screenshots/m2.1/`): Citizen Home (EN + Marathi nav/date), Complaint Compose (Voice + Text), Ticket Tracking, Officer Overview (KPI icons + dataset origin), Officer Queue (`Search complaints` unclipped, `266px` width): `PASS`
  - Android Back exits Full-Screen Preview → Showcase: `PASS`
  - Android Back dismisses `BottomSheet` first inside Officer Queue without exiting Queue: `PASS`
  - Horizontal overflow (`scrollW == clientW`) across EN, Marathi, Hindi BottomNav, Voice/Text tabs, and `360×800` at **`130%` font scale**: `PASS`
  - Note: Software keyboard dismissal/overlap (`adjustResize` on real typing) will be further tested during M3/M6 live form flows (`NOT TESTED` with real IME typing in M2.1).

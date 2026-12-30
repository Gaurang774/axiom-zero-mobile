# AXIOM ZERO Mobile — Progress Tracker

## Current State

- **Active Branch:** `feat/design-system` (branched from verified `develop` `4240d25`)
- **Completed Phases:** M0 (`develop`), M1 / M1.1 (`develop`), **M2 Design System** (`feat/design-system`, pending visual design review)
- **Next Step:** User visual review of M2 screenshots & approval before merging `feat/design-system` → `develop` and starting M3. Do **not** begin M3 yet.

## Phase Summary (M0–M8)

| Phase | Branch | Status | Notes |
| --- | --- | --- | --- |
| M0 | `develop` (`202ec43`) | `DONE` | Baseline (`53585aa` local vs `9af41e5` `origin/extensions`), API contracts, M0–M8 parity, memory docs, sanitized screenshots |
| M1 / M1.1 | `develop` (`4240d25`) | `DONE` | Foundation, Keystore storage, native HTTP, 3 physical-device defects fixed, verified on `CPH2661` (`f709a472`) |
| M2 | `feat/design-system` | `DONE_PENDING_REVIEW` | Semantic tokens (contrast-verified), 16 core + 2 supporting components, overlay-first Android Back stack, dev-only showcase + 5 previews + 7 physical-device screenshots |
| M3–M8 | — | `TODO` | Citizen C01–C12, Officer O01–O13, Extensions E01–E07, Mobile polish, Complete testing, Signed release APK |

## Tracked Outstanding Verification Follow-Ups (Not Yet Passed)

1. **Live voice transcription verification (target: M3):** `POST /api/intake` multipart WAV transport parsed cleanly (`HTTP 400` missing `GEMINI_API_KEY` on isolated server), but real STT transcription with a configured provider key is `BLOCKED` / pending M3.
2. **Physical-device E05 replay & lost-response recovery with `VITE_EXT_E05=true` (target: before completing M5 E05):** Verified backend-only against isolated `5055` and fail-safe blocked on-device when `VITE_EXT_E05=false`; full on-device run with E05 enabled is `NOT TESTED`.
3. **Development dependency advisory remediation (target: before M8 release):** `npm audit --omit=dev` has `0` vulnerabilities, while dev-only `jsdom` → `parse5` carries 2 high-severity advisories (`GHSA-wp8c-jm64-5g84`).
4. **Network connectivity detection during USB reconnection (target: M6):** `@capacitor/network` briefly reported `OFFLINE` during USB re-enumeration while using `adb reverse`.
5. **Real browser console UI verification of mobile-created complaints (target: cross-platform testing / M7):** Queue appearance was verified via `/api/queue` API; visual verification inside the rendered `/console` browser UI remains pending.

## M2 Verification Summary

- **Automated:**
  - `npm run typecheck`: `PASS` (0 errors)
  - `npm test`: `PASS` (5 files, 23/23 tests — includes M1 foundation + 10 M2 component/overlay tests)
  - `npm run build` (prod): `PASS` (`251.17 kB`, `0` showcase/diagnostics UI strings)
  - `npm run cap:debug` + `gradlew.bat assembleDebug`: `PASS` (`BUILD SUCCESSFUL in 15s`)
- **Physical Android Device (`CPH2661` / `f709a472`):**
  - Showcase & 5 previews installed and launched (`TotalTime: 992ms`), `0` crashes, `logcat_bytes=0`: `PASS`
  - Android Back button dismisses `BottomSheet` first, then pops Showcase → Home: `PASS`
  - Horizontal overflow checks (`scrollW == clientW`):
    - Device native (`354px`): `PASS` across all 6 showcase tabs
    - Emulated `360×800` (100% & **130% font scale**), `390×844`, `412×915`, `430×932`, `768×1024`: `PASS`
  - Devanagari (`मराठी`, `हिन्दी`, `परिसर`, `स्टेशन रोड`) rendered cleanly with zero clipped matras: `PASS`
  - 7 device screenshots captured under `docs/screenshots/m2/`: `PASS`

# AXIOM ZERO Mobile — Progress Tracker

## Current State

- **Active Branch:** `feat/citizen` (branched from verified `develop` `708539c`)
- **Completed Phases:** M0 (`develop`), M1 / M1.1 (`develop`), M2 / M2.1 (`develop` `708539c`), **M3.1 Citizen Navigation, Language & Text Intake** (`feat/citizen`, pending review)
- **Next Step:** User review of M3.1 before starting **M3.2 — Voice Recording, Audio Upload & Transcription**. Do **not** merge `feat/citizen` or start M3.2 yet.

## Phase Summary (M0–M8)

| Phase | Branch | Status | Notes |
| --- | --- | --- | --- |
| M0 | `develop` (`202ec43`) | `DONE` | Baseline (`53585aa` local vs `9af41e5` `origin/extensions`), API contracts, M0–M8 parity, memory docs, sanitized screenshots |
| M1 / M1.1 | `develop` (`4240d25`) | `DONE` | Foundation, Keystore storage, native HTTP, 3 physical-device defects fixed, verified on `CPH2661` |
| M2 / M2.1 | `develop` (`708539c`) | `DONE` | Semantic tokens, 18 reusable components, full-screen device previews approved |
| M3.1 | `feat/citizen` | `DONE_PENDING_REVIEW` | Production citizen shell, EN/MR/HI localization, independent complaint language, validated text intake (`MAX_TEXT_CHARS=2000`), IME keyboard fix, unsent-draft Back guard |
| M3.2 | `feat/citizen` | `TODO` | Voice recording, audio file upload & live STT transcription |
| M3.3 | `feat/citizen` | `TODO` | Draft review, taluka/locality editing, `POST /api/grievances` confirmation |
| M3.4 | `feat/citizen` | `TODO` | Ticket tracking lookup, timeline, confirm, dispute, history & access recovery |
| M4–M8 | — | `TODO` | Officer O01–O13, Extensions E01–E07, Mobile polish, Complete testing, Signed release APK |

## Tracked Outstanding Verification Follow-Ups (Not Yet Passed)

1. **Live voice transcription verification (target: M3.2):** Multipart WAV transport verified in M1.1 (`HTTP 400` missing `GEMINI_API_KEY` on isolated server); real STT verification pending M3.2.
2. **Physical-device E05 replay & lost-response recovery with `VITE_EXT_E05=true` (target: before completing M5 E05):** Verified backend-only against isolated `5055` and fail-safe blocked on-device when `VITE_EXT_E05=false`; full on-device run with E05 enabled is `NOT TESTED`.
3. **Development dependency advisory remediation (target: before M8 release):** `npm audit --omit=dev` has `0` vulnerabilities; dev-only `jsdom` → `parse5` carries 2 high-severity advisories (`GHSA-wp8c-jm64-5g84`).
4. **Network connectivity detection during USB reconnection (target: M6):** `@capacitor/network` briefly reported `OFFLINE` during USB re-enumeration while using `adb reverse`.
5. **Real browser console UI verification of mobile-created complaints (target: cross-platform testing / M7):** Verified via `/api/queue` API; visual `/console` browser check pending.

## M3.1 Verification Summary

- **Automated:**
  - `npm run typecheck`: `PASS` (0 errors)
  - `npm test`: `PASS` (7 files, **31/31 tests** — includes 6 new `CitizenApp` tests)
  - `npm run build` (production): `PASS` (`300.12 kB`, `0` synthetic ticket IDs, `0` showcase/preview/diagnostics UI strings; only unreachable i18n dictionary string `Developer Tools (Debug Build Only)` remained)
  - `npm run cap:debug` + `gradlew.bat assembleDebug`: `PASS` (`BUILD SUCCESSFUL in 12s`)
- **Physical Android Device (`CPH2661` / `f709a472`):**
  - Citizen Home honest state (`0` synthetic tickets; displayed real Keystore saved-ticket error when `adb reverse` was disconnected): `PASS`
  - Marathi interface language persisted across force-stop restart (`am start -S`): `PASS`
  - Honest M3.2 Voice unavailable notice (no fake recording): `PASS`
  - Textarea `resize: none`, `maxLength: 2000`, `Continue` disabled for empty/whitespace: `PASS`
  - Typed Marathi text preserved across Voice ↔ Text toggle and tab switches: `PASS`
  - `Continue` validates locally without calling `POST /api/grievances`: `PASS`
  - Real Android IME soft keyboard clearance (`BottomNav` auto-hides on input focus / `visualViewport` shrink): `PASS`
  - Android Back button guards unsent draft (`Keep draft & go back` safely above `Discard draft`): `PASS`
  - Overflow `360×800 @ 130%` font scale: `PASS` (`scrollW=360 clientW=360`)
  - Logcat crashes/secrets: `PASS` (`logcat_bytes=0`)

# AXIOM ZERO Mobile — Progress Tracker

## Current State

- **Active Phase:** M0 and M1 foundation **COMPLETE** (merged to `develop`); preparing M2 read-only UI/UX proposal on `feat/design-system`.
- **Next Step:** Review & approve the M2 Mobile UI/UX Design Proposal before implementing any M2 components.

## Phase Summary (M0–M8)

| Phase | Branch | Status | Notes |
| --- | --- | --- | --- |
| M0 | `develop` (`202ec43`) | `DONE` | Baseline (`53585aa` local vs `9af41e5` `origin/extensions`), API contracts, M0–M8 parity, memory docs, sanitized screenshots |
| M1 / M1.1 | `feat/foundation` → `develop` | `DONE` | Foundation, Keystore storage, native HTTP, 3 physical-device defects fixed, verified on `CPH2661` (`f709a472`) |
| M2 | `feat/design-system` | `PROPOSAL` | Read-only UI/UX design proposal pending review; no M2 component code written yet |
| M3–M8 | — | `TODO` | Citizen C01–C12, Officer O01–O13, Extensions E01–E07, Mobile polish, Complete testing, Signed release APK |

## Tracked Outstanding Verification Follow-Ups (Not Yet Passed)

1. **Live voice transcription verification (target: M3):** `POST /api/intake` multipart WAV transport parsed cleanly (`HTTP 400` missing `GEMINI_API_KEY` on isolated server), but real STT transcription with a configured provider key is `BLOCKED` / pending M3.
2. **Physical-device E05 replay & lost-response recovery with `VITE_EXT_E05=true` (target: before completing M5 E05):** Verified backend-only against isolated `5055` and fail-safe blocked on-device when `VITE_EXT_E05=false`; full on-device run with E05 enabled is `NOT TESTED`.
3. **Development dependency advisory remediation (target: before M8 release):** `npm audit --omit=dev` has `0` vulnerabilities, while dev-only `jsdom` → `parse5` carries 2 high-severity advisories (`GHSA-wp8c-jm64-5g84`). Remediate in a separate dependency-hygiene commit.
4. **Network connectivity detection during USB reconnection (target: M6):** `@capacitor/network` briefly reported `OFFLINE` during USB re-enumeration while using `adb reverse`.
5. **Real browser console UI verification of mobile-created complaints (target: cross-platform testing / M7):** Queue appearance was verified via `/api/queue` API; visual verification inside the rendered `/console` browser UI remains pending.

## Verified Toolchain & Dependency Versions

| Tool / Package | Exact Version |
| --- | --- |
| Node.js / npm | `24.16.0` / `12.2.3` |
| JDK (global, unchanged) | `26.0.1` |
| Gradle wrapper / AGP | `9.8.2` / `9.4.1` |
| Android SDK compile / target / min | `37` / `37` / `26` (`build-tools 36.0.0`) |
| Test device | `CPH2661` (`product:CPH2661IN`, `device:OP5E93L1`, Android WebView via `adb reverse tcp:5050 tcp:5055`) |
| `@capacitor/core`, `@capacitor/android`, `@capacitor/cli` | `^9.2.1` |
| `@aparajita/capacitor-secure-storage` | `^9.0.0` (Android Keystore-backed) |
| `@capacitor/app`, `@capacitor/network`, `@capacitor/preferences` | `^9.0.3` |
| `react` / `react-dom` / `vite` / `tailwindcss` | `^19.3.1` / `^19.3.1` / `^8.4.6` / `^4.3.5` |
| `typescript` / `vitest` / `@testing-library/react` / `jsdom` | `^5.8.0` / `^5.1.2` / `^16.3.3` / `^26.0.0` |

## M1.1 Defects Caught & Fixed on Physical Device

1. **`MetaResponse.seeded` crash (`Minified React error #31`):** `GET /api/meta` returns `seeded: { cached, categories, departments, history }`, not a `number`. Fixed typing in `src/api/types.ts`, rendering in `src/App.tsx`, and added regression unit test.
2. **Capacitor bridge logcat exposure:** Default Capacitor debug bridge logging printed `CapacitorHttp` request/response payloads to Android `logcat`. Set `loggingBehavior: 'none'` in `capacitor.config.ts` → verified `0` secret leaks in `logcat`.
3. **E04 paired `before_after` upload probe & response field names:** Backend `e04.py` defaults to `evidence_mode: "officer_note"` and ignores photos unless `evidence_mode: "before_after"` is sent with **both** `before_photo` and `after_photo`. Updated M1 Diagnostics probe to send both photos with `evidence_mode: "before_after"`, assert `before_mime && after_mime`, and align `EvidenceSubmission` fields (`before_mime`, `after_mime`, `review_status`).

## M1.1 `npm audit` Findings

- `npm audit --omit=dev`: **`0` vulnerabilities** (no production/APK exposure).
- `npm audit` (all deps): **`2` high-severity dev-only advisories** — `jsdom` (`20.0.0 - 27.0.0`, direct devDependency) → `parse5` (`7.0.0 - 8.1.0`, transitive), `GHSA-wp8c-jm64-5g84` (`CWE-248`, CVSS `7.5`, DoS via incorrect low-surrogate pairing).
- **Impact:** Local Vitest unit-test environment only; not bundled in `dist/` or Android APK.
- **Smallest compatible remediation:** Upgrade `jsdom` (`^31.3.0`) or add an npm override for `parse5 >= 8.1.1` in a separate dependency-hygiene commit (deferred here to avoid unrelated upgrades).

## M1.1 Verification Summary

### Physical Android Device (`CPH2661`, `adb reverse tcp:5050 tcp:5055` → isolated `127.0.0.1:5055`)
- Launch without crash (`TotalTime: 1034ms`), Android Keystore active: `PASS`
- Hardware back button pops Diagnostics → Home without closing app: `PASS`
- API connectivity (`/api/meta`, 30 categories, 20 departments, 800 seeded): `PASS`
- Synthetic complaint submit (`GRV-00804`, `HTTP 201`) + visible in backend `/api/queue`: `PASS`
- Ticket retrieval from Android Keystore (`HTTP 200`): `PASS`
- Officer status update (`Closed`) reflected on mobile: `PASS`
- Invalid ticket token rejected (`HTTP 401`): `PASS`
- Ticket access survives force-stop & relaunch (`Saved Tickets: 1`, `GRV-00804 Closed`): `PASS`
- Officer session auth verify + clear on logout & restart (`Signed out`): `PASS`
- E04 paired `before_after` PNG multipart upload (`HTTP 201 EVD-GRV-00804-4D1780`, `before_mime=image/png`, `after_mime=image/png`): `PASS`
- E04 authenticated binary photo GET (`HTTP 200`, `117 bytes`, `image/png`, WebView preview `32×32`): `PASS`
- Audio multipart transport (`POST /api/intake`, WAV bytes): `BLOCKED` for live STT (`HTTP 400`, missing `GEMINI_API_KEY` on isolated test server; multipart parsed cleanly)
- Offline / dropped reverse submit safety (0 duplicates, `total_before=804`, `total_after=804`, pending record kept): `PASS`
- Idempotent replay on-device with `VITE_EXT_E05=false`: fail-safe blocked retry as designed (`VALIDATION`); live E05 replay (`200`), conflict (`409`), and recovery (`403`/`200`/`401`) verified separately against isolated backend (`PASS` backend-only, `NOT TESTED` on-device with `VITE_EXT_E05=true`)
- Logcat secret & crash scan: `PASS` (`0` secrets, `0` crashes)

### Automated & Production Build Hygiene
- `npm run typecheck`: `PASS`
- `npm test`: `PASS` (4 files, 13/13 tests — mocked fetch/storage)
- `npm run build` (production): `PASS` (`0` matches for Diagnostics/endpoint UI strings; `251.10 kB` vs `266.55 kB` dev)
- `npm run cap:debug` + Gradle `assembleDebug`: `PASS` (`BUILD SUCCESSFUL in 15s`)

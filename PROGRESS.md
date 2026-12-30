# AXIOM ZERO Mobile — Progress Tracker

## Current State

- **Active Branch:** `feat/citizen` (branched from verified `develop` `708539c`)
- **Completed Phases:** M0 (`develop`), M1 / M1.1 (`develop`), M2 / M2.1 (`develop` `708539c`), M3.1 + follow-ups (`aceec83`), M3.2 (`37d5c04`) + targeted refinements (`e8a2225`), **M3.3 Draft Review, Location & Submission** (`feat/citizen`, pending physical-device screenshot verification & review)
- **Next Step:** Reconnect `CPH2661` to capture M3.3 physical-device screenshots (`verify_m33_device.mjs`) and review M3.3 before starting **M3.4 — Ticket Tracking, History, Confirmation & Dispute**. Do **not** merge `feat/citizen` or start M3.4 yet.

## Phase Summary (M0–M8)

| Phase | Branch | Status | Notes |
| --- | --- | --- | --- |
| M0 | `develop` (`202ec43`) | `DONE` | Baseline (`53585aa` local vs `9af41e5` `origin/extensions`), API contracts, M0–M8 parity, memory docs, sanitized screenshots |
| M1 / M1.1 | `develop` (`4240d25`) | `DONE` | Foundation, Keystore storage, native HTTP, 3 physical-device defects fixed, verified on `CPH2661` |
| M2 / M2.1 | `develop` (`708539c`) | `DONE` | Semantic tokens, 18 reusable components, full-screen device previews approved |
| M3.1 | `feat/citizen` (`aceec83`) | `DONE_PENDING_REVIEW` | Citizen shell, EN/MR/HI localization, independent complaint language, Keystore draft persistence, `initSecureStorage()` race fix, `Continue editing` dialog, compact refresh warning, stripped phase labels |
| M3.2 | `feat/citizen` (`37d5c04`, `e8a2225`) | `DONE_APPROVED` | Zero-dep `AxiomAudioPlugin`, centered M2.1 idle mic, action ordering, stale-response sequence guard, edited-transcript retranscription confirm, pinned header, live `gemini-3.1-flash-lite` E2E verified |
| M3.3 | `feat/citizen` | `DONE_PENDING_DEVICE_RUN` | Dedicated Draft Review + Location + Explicit Submission, D-08 immutable snapshot & correction protection, double-tap lock, E05 conditional retry/replay/409, post-create storage-failure resilience, citizen-safe Result screen (`triage_pending` safe), EN/MR/HI localized |
| M3.4 | `feat/citizen` | `TODO` | Ticket tracking lookup, timeline, confirm, dispute, history & access recovery |
| M4–M8 | — | `TODO` | Officer O01–O13, Extensions E01–E07, Mobile polish, Complete testing, Signed release APK |

## Tracked Outstanding Verification Follow-Ups (Not Yet Passed)

1. **M3.3 physical-device screenshot & CDP run (`CPH2661`):** M3.3 APK installed (`Success`), then USB disconnected before screenshot capture; rerun `verify_m33_device.mjs` once reconnected (`NOT TESTED` on device).
2. **Human Marathi, Hindi & mixed-language live speech STT (pending M3.2 physical test):** Live English synthetic spoken WAV passed via `gemini-3.1-flash-lite`; human multilingual speech remains `NOT TESTED`.
3. **Continuous voice recording for at least 30 seconds (pending M3.2 physical test):** Verified 3–5s live recordings; >=30s soak remains `NOT TESTED`.
4. **Permanent microphone permission denial & OS Settings redirect (pending M3.2 physical test):** ColorOS `CPH2661` blocks `adb shell pm revoke`; UI states covered by unit tests only (`NOT TESTED` on device).
5. **Physical-device E05 replay & lost-response recovery with `VITE_EXT_E05=true` (target: before completing M5 E05):** Verified backend-only against isolated `5055`; full on-device run with E05 enabled is `NOT TESTED`.
6. **Development dependency advisory remediation (target: before M8 release):** `npm audit --omit=dev` has `0` vulnerabilities; dev-only `jsdom` → `parse5` carries 2 high-severity advisories (`GHSA-wp8c-jm64-5g84`).
7. **Network connectivity detection during USB reconnection (target: M6):** `@capacitor/network` briefly reported `OFFLINE` during USB re-enumeration while using `adb reverse`.
8. **Real browser console UI verification of mobile-created complaints (target: cross-platform testing / M7):** Verified via `/api/queue` API; visual `/console` browser check pending.

## M3.3 Verification Summary

- **Automated & Build:**
  - `npm run typecheck`: `PASS` (0 errors)
  - `npm test`: `PASS` (9 files, **48/48 tests** — includes D-08 exact regression, unedited/text/location/combined edit flags, user-location merge priority, stale-snapshot skip, double-tap lock, `triage_pending` null dept/category, post-create storage failure without resubmit, offline/timeout/`400`/`409`/`429`/`500`, E05 HTTP `200` replay, Back navigation, stale voice response guard, retranscription confirm)
  - `npm run build` (production): `PASS` (`367.08 kB`, `PROD_LEAK=False`)
  - `npm run cap:debug` + `gradlew.bat assembleDebug`: `PASS` (`BUILD SUCCESSFUL in 17s`, `app-debug.apk` `5,019,181` bytes)
- **Isolated Backend Integration (`127.0.0.1:5055`, stub classifier, synthetic data):**
  - `D08_PERSISTED`: `PASS` (`GRV-00806`, persisted `normalized_text="A water pipeline is leaking near Railway Station."`, `broad_location_locality="Railway Station"`, `broad_location_taluka="Haveli"`, stale streetlight summary replaced)
  - `E05_REPLAY`: `PASS` (`HTTP 200`, `replayed: true`, same `GRV-00806`, no `access_token`)
  - `E05_CONFLICT_409`: `PASS` (`HTTP 409` when reusing key with different payload)
  - `MANUAL_TRIAGE_NULL`: `PASS` (`GRV-00807`, `triage_pending: true`, `category: null`, `department: null`)
- **Physical Android Device (`CPH2661` / `f709a472`):**
  - APK install (`adb install -r`): `PASS` (`Success`)
  - M3.3 CDP workflow & 9 screenshots (`verify_m33_device.mjs`): `BLOCKED` / `NOT TESTED` (USB disconnected immediately after install)
  - Backend repo `git status` & PID `33704` (`127.0.0.1:5050`): untouched (`PASS`)

## M3.1 Follow-Up Verification Summary (`aceec83`)

- **Fixed & Verified:**
  - Real cold-start race condition in `src/storage/secureStorage.ts` fixed via shared `initPromise` (previously concurrent calls saw `memory-only`). Verified `Saved securely on this device.` on `More`, `Draft saved securely on this device.` on `Compose`, and `GRV-00804` / `GRV-00805` loaded on cold start.
  - Compact `NotificationBanner` warning on refresh failure preserving any successfully loaded tickets (`Promise.allSettled`).
  - Connected / disconnected (`adb reverse` removed) / reconnected (`Retry safely` cleared warning and reloaded tickets) verified on `CPH2661`.
  - Unsent-draft `ConfirmDialog` now offers `Continue editing`, `Keep draft & go back`, and `Discard draft`; fixed Back overlay re-registration bug when choosing `Continue editing`.
  - Encrypted draft survived real Android `am force-stop` + relaunch on `CPH2661`.
  - `Clear draft` scrolled bottom clearance above `BottomNav`: `33 px`.
  - Stripped all `M3.x` phase strings and dev-tool labels from production JS bundle (`PROD_LEAK=False`).

## M3.2 Verification Summary

- **Automated:**
  - `npm run typecheck`: `PASS` (0 errors)
  - `npm test`: `PASS` (8 files, **39/39 tests** — includes 5 new M3.2 voice tests + Keystore concurrency test)
  - `npm run build` (production): `PASS` (`335.74 kB`, `PROD_LEAK=False` — zero `M3.x`, dev labels, or provider env var names)
  - `npm run cap:debug` + `gradlew.bat assembleDebug`: `PASS` (`BUILD SUCCESSFUL in 13s`, compiled `AxiomAudioPlugin.java`)
- **Physical Android Device (`CPH2661` / `f709a472`):**
  - Voice idle & pre-prompt microphone rationale (`01-voice-idle.png`, `02-mic-rationale.png`): `PASS`
  - Real OS `RECORD_AUDIO` granted (`USER_SET`), native `MediaRecorder` recording (`03-recording.png`, `00:03 / 02:00`): `PASS`
  - Recorded `.m4a` (`audio/mp4`, 33,693 bytes for 5s, mode `-rw-------` in app-private `cache/axiom_voice/`): `PASS`
  - Native `MediaPlayer` play/pause (`04-recorded-playback.png`): `PASS`
  - Delete removes temp `.m4a` file completely (`cache/axiom_voice/` empty): `PASS`
  - Android Back during recording stops & preserves audio safely: `PASS`
  - App backgrounding (`KEYCODE_HOME`) during recording stops, releases mic, shows interruption banner: `PASS`
  - Voice ↔ Text switch preserves typed draft text: `PASS`
  - No-key isolated server (`5055`) honest `HTTP 400` warning above `Retry safely`, preserving audio with zero synthetic transcript (`05-error-recovery.png`): `PASS`
  - Live Gemini `gemini-3.1-flash-lite` transcription E2E (`synth_en_complaint.wav` via `FileUploadControl` → native `CapacitorHttp` multipart → `POST /api/intake` on temporary isolated `5056` → `Review transcript` → `Use this text in complaint` auto-filled `Station Road`, zero auto-submit) (`07-transcription-loading.png`, `08-live-transcription-success.png`): `PASS`
  - Marathi Voice UI Devanagari layout (`06-voice-marathi.png`, `354px`, `scrollW=354 clientW=354`): `PASS`
  - Logcat sensitive-data check (`logcatLength=0`, `logcatHasSensitiveLeak=false`): `PASS`
  - Live human Marathi/Hindi/mixed speech & ~30s recording soak: `NOT TESTED`
  - Backend repo `git status` & PID `33704` (`127.0.0.1:5050`): untouched (`PASS`)

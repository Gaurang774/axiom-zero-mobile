# AXIOM ZERO Mobile — M0 Baseline Audit

**Date:** 2026-12-30  
**Audited backend repository (read-only):** `/home/denizuh/git/agentic-ai-grievance-demo`  
**Mobile repository:** `/home/denizuh/git/axiom-zero-mobile`  
**Status:** Phase M0 (audit & freeze) — zero files modified in backend repo, zero mobile app code written yet.

---

## 1. Repository & Branch Snapshot

| Branch | HEAD Commit | Notes |
|---|---|---|
| `main` (`origin/main`) | `f37821f` | Merge PR #24 (`ext/foundation-branch-ci`). Core app only (`index.html`, `console.html`, `tailwind.js`). |
| `major-fixes` (`origin/major-fixes`) | `0c63f82` | Merge PR #20 (`fix/hafta-context`). Pre-extension stabilization base. |
| `extensions` (`origin/extensions`) *(checked out)* | `9af41e5` | Active demo/feature branch (`feat(d5): Apple light frosted-glass theme for RAG policy builder`). Adds 79 files / +16,426 lines over `main`, including 4 extension JS modules and 3 Flask extension blueprints. |

**Running services at audit time:** Neither Flask (`127.0.0.1:5050`) nor `laya-serve` (`127.0.0.1:8000`) was running when this audit was captured.

---

## 2. Frontend Assets Audited (`extensions` branch)

| File | Size | Lines | Role | Present on `main`? |
|---|---|---|---|---|
| `src/demo_zero/templates/index.html` | 53,246 B | 893 | Citizen intake & tracking UI | Yes |
| `src/demo_zero/templates/console.html` | 89,329 B | 1,483 | Officer dashboard & queue UI | Yes |
| `src/demo_zero/static/tailwind.js` | 407,279 B | 83 | Local Tailwind runtime bundle | Yes |
| `src/demo_zero/static/extensions/loader.js` | 4,139 B | 155 | Dynamic extension module loader | No (`extensions` only) |
| `src/demo_zero/static/extensions/governance.js` | 41,865 B | 857 | E01 policies, drafts, recovery, RAG policy builder UI | No (`extensions` only) |
| `src/demo_zero/static/extensions/operations.js` | 22,592 B | 470 | E03 tasks, E04 evidence upload/review UI | No (`extensions` only) |
| `src/demo_zero/static/extensions/intelligence.js` | 22,551 B | 529 | Security events, hotspots, escalations, reminders UI | No (`extensions` only) |

### Key Template Conversion Findings
- **Zero Jinja template variables (`{{ }}` or `{% %}`)** in both `index.html` and `console.html`. Both are already pure static HTML/CSS/JS — no template rewrite needed.
- **Root-relative paths that must be rewritten for Vite/Capacitor:**
  - `/static/tailwind.js`
  - `/static/extensions/{loader,governance,operations,intelligence}.js`
  - `/` and `/console` navigation links
  - All `/api/...` calls must prepend a configurable `API_BASE_URL` (e.g., `http://<laptop-lan-ip>:5050`).
- **Browser storage keys used today:**
  - `index.html`: `officerToken`, `ticketTokens`
  - `console.html`: `officerId`, `officerToken`
- **Browser/device APIs used today:**
  - `index.html`: `MediaRecorder`, `getUserMedia` (requires Android `RECORD_AUDIO` permission in Capacitor).
  - `console.html`: `Notification` (web notifications API).

---

## 3. Critical Phase M1 Blockers Found

1. **Host binding:** `src/demo_zero/web.py:976` runs `app.run(host="127.0.0.1", port=port, debug=False)`. A physical Android device over Wi-Fi cannot reach `127.0.0.1` on the laptop.
2. **No CORS headers:** `web.py` sets `X-Content-Type-Options`, `X-Frame-Options: DENY`, and `Referrer-Policy: no-referrer` in `@app.after_request`, but does **not** emit `Access-Control-Allow-Origin` or handle `OPTIONS` preflight requests. A Capacitor WebView (`http://localhost` / `capacitor://localhost`) calling `http://<laptop-ip>:5050` will be blocked by CORS unless handled (either via a local dev proxy / reverse proxy or a later agreed backend config change).
3. **Android SDK env var:** `node`, `npm`, `npx`, `java`, `javac`, `adb`, `gradle`, and `gh` are all installed on this laptop, but `ANDROID_HOME` is currently `unset` (needs checking before Phase M6 APK build).

---

## 4. Recommended Reference Base

- Start mobile foundation (M1) targeting the **`extensions`** branch's API surface while guarding optional extension panels behind `/api/{module}/status` so the app gracefully degrades if pointed at a `main` backend.
- Keep `agentic-ai-grievance-demo` **strictly read-only** from the mobile workspace.

---

## 5. Pending Items to Complete M0
- [ ] Start Flask backend (`127.0.0.1:5050`) when ready and capture baseline screenshots of `/` (Citizen) and `/console` (Officer).
- [ ] Confirm whether `axiom-zero-mobile` should also be created as a private GitHub repository via `gh`.
- [ ] Confirm `~/Android` SDK path so `ANDROID_HOME` is documented before Phase M6.

# Testing & Verification Guide — Smart Study Buddy

This document records the verification strategy, automated regression coverage, live API/browser checks, and interactive validation checklists executed through **Phase 12**.

---

## 1. Automated Verification Run (Phase 12 Production Verification)

All automated checks in Phase 12 were executed against the compiled production build (`dist/` + `dist/server.cjs`) running with `NODE_ENV=production`, `TRUST_PROXY=true`, an isolated `PORT`, and an isolated temporary `UPLOADS_DIR` + temporary headless Chrome CDP profile. All temporary QA database records were removed automatically at teardown.

### Latest Run Results (`53 / 53` Passed)

| Category | Verified Checks | Result |
|---|---|---|
| **Type Safety & Build** | `npm run lint` (`tsc --noEmit`), `npm run build` (`vite build` + `esbuild server.ts`) | **0 errors** (`dist/server.cjs` `371.0 kB`, main chunk `285.39 kB`) |
| **Deployment Readiness** | `GET /api/health` (`status: ok`, MongoDB `connected`, `UPLOADS_DIR` active), `GET /healthz`, bundled `seed-0.pdf` sync & download, React Router SPA refresh (`/`, `/login`, `/dashboard`, `/admin/dashboard`), unknown `/api/*` returning JSON `404`, `0` Mongoose `new: true` warnings | **Passed** |
| **Security & Auth** | `x-powered-by` disabled, `nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, HTTPS proxy `Strict-Transport-Security`, strict CORS reject on untrusted origin, NoSQL operator payload rejected (`400`), invalid JWT (`401`), student blocked from admin (`403`), fail-closed `503` when `MONGODB_URI` is missing in `NODE_ENV=production` | **Passed** |
| **PDF Notes & PYQs** | Non-PDF upload rejected (`400`), Admin PDF note & PYQ upload (`201`), student search & filter lookup, file download starting with `%PDF-`, Admin deletion cleanup | **Passed** |
| **Live Gemini AI Endpoints** | Single live requests against `gemini-3.5-flash-lite`: `chat-tutor`, `generate-quiz`, `summarize-notes`, `generate-questions`, `generate-study-plan`, `code/ai-help`, `career/guidance`, `generate-cover-letter` (`HTTP 200` with schema checks) | **Passed (`8 / 8`)** |
| **Coding Execution Guard** | `GET /api/code/status`, `POST /api/code/run` returns honest `503` when public `emkc.org` lacks API key/sandbox config | **Passed** |
| **Productivity & Chrome CDP** | To-Do creation, Pomodoro duplicate `sessionKey` guard (`201` -> `200 duplicate`), Chrome Notification & Web Audio API availability, Pomodoro running state restored after page reload, Student PDF Viewer Modal preview/download UI, PYQ Hub display, Mobile `360px` navigation drawer (`overflow=0px`), Admin Dashboard telemetry & Student Directory table (`1920px` + `360px overflow=0px`), `0` uncaught JS exceptions | **Passed** |

---

## 2. Prior Phase Suites (Phases 8–10)

Earlier focused functional suites also verified and preserved across refactoring:
- **Admin RBAC & Lifecycle:** Duplicate prevention (`409`), linked deletion guards (`409`), student suspend/activate (`403 ACCOUNT_SUSPENDED` enforcement), persistent `adminauditlogs`, and restart durability.
- **Coding & Internships:** Isolated Piston-protocol verdicts (`Accepted`, `Wrong Answer`, `Compilation Error`, `Time Limit Exceeded` tested via local HTTP Piston-protocol responder), hidden test-case stripping (`hiddenTestCount` only), bookmarks, and 5-stage Kanban isolation.
- **Productivity & Streaks:** Consecutive daily streak continuity and missed-day reset logic over `/api/progress/overview`.

---

## 3. Running Local Verification Checks

```bash
# Type-check & production bundle
npm run lint
npm run build

# Dependency security audit (production dependencies only)
npm audit --omit=dev
```

---

## 4. Remaining Manual Spot-Checks (Physical Browser / Hosting Environment)

- **OS-Level Notification Permission Prompt:** Trigger `Notification.requestPermission()` in an interactive desktop/mobile browser session (headless Chromium keeps permission at `"default"`).
- **Audio Output Hardware Check:** Listen to the Web Audio API completion chime on physical speakers/headphones at timer completion.
- **Live Cloud Hosting Smoke Check (After Choosing a Host):** Verify `GET /api/health` on the live HTTPS domain and confirm persistence behavior for your chosen storage setup (`UPLOADS_DIR` volume or S3/R2 object storage).
- **External Piston Sandbox Integration (Optional):** Once an authorized Piston endpoint or self-hosted Linux Docker Piston container is configured in `PISTON_API_URL`, run Python/JS/C++ submissions end-to-end in the Coding Arena.

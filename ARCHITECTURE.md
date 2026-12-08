# Architecture Documentation — Smart Study Buddy

## 1. High-Level System Architecture

Smart Study Buddy uses a unified Node.js + Express backend (`server.ts`, compiled to `dist/server.cjs` via esbuild) that serves both:
1. All REST API endpoints (`/api/*`) and uploaded PDF assets (`/uploads/*`).
2. The single-page React 19 + Vite frontend (`dist/`) in production, or Vite HMR middleware in development.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Client Browser (React 19, Vite 6, React Router v7, Tailwind CSS v4)    │
│  - Route & Panel Lazy Loading (React.lazy + Suspense)                   │
│  - Monaco Code Editor (codingArena chunk)                               │
│  - Local Session State (smart-study-buddy-user JWT, Pomodoro wall-clock)│
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ HTTPS / REST JSON / Multipart PDF
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Express 4 Server (server.ts -> dist/server.cjs)                         │
│  1. Security Headers (X-Frame-Options, nosniff, Referrer-Policy, HSTS)  │
│  2. Origin-Scoped CORS Delegate (same-host, APP_URL, ALLOWED_ORIGINS)   │
│  3. Boundary Sanitizer (stripNoSqlOperators on body & query params)     │
│  4. Route Rate Limiters (authRateLimiter, aiRateLimiter, codeRunLimiter)│
│  5. JWT Authentication & RBAC (student vs admin)                        │
│  6. Multer PDF Ingestion (%PDF- magic header + safeResolveUploadPath)   │
│  7. Graceful Shutdown (SIGTERM/SIGINT -> httpServer.close + Mongoose)   │
└───────┬───────────────────────────────┬──────────────────────┬──────────┘
        │                               │                      │
        ▼                               ▼                      ▼
┌───────────────────┐   ┌────────────────────────┐   ┌────────────────────┐
│ MongoDB / Atlas   │   │ Google Gemini Service   │   │ Piston Sandbox API │
│ (Mongoose 9 ODM)  │   │ (geminiService.ts)      │   │ (PISTON_API_URL)   │
│ 22 Collections    │   │ @google/genai + retries │   │ Isolated Execution │
└───────────────────┘   └────────────────────────┘   └────────────────────┘
```

---

## 2. Frontend Architecture (`src/`)

- **Routing (`src/main.tsx`, `src/routes.tsx`):**
  - Public routes: `/`, `/login`, `/register`, `/admin`, `/admin/login`.
  - Protected student routes (`StudentProtectedRoute`): `/dashboard` -> checks JWT signature expiry (`isJwtValid`) client-side and validates live token/suspension status via `/api/auth/me`.
  - Protected admin routes (`AdminProtectedRoute`): `/admin/dashboard` -> verifies `role === 'admin'` via `/api/auth/admin/me`.
- **Bundle & Code Splitting (`vite.config.ts`, `src/main.tsx`, `src/App.tsx`):**
  - Vendor chunks split cleanly via `manualChunks`: `react-vendor`, `monaco-vendor`, `ui-vendor`.
  - Feature modules (`CodingArena`, `UniversalInternshipHub`, `AdminLayout`, PDF/PYQ managers, AI modals, Pomodoro, To-Do, Progress Dashboard) are dynamically loaded via `React.lazy` with `<Suspense>`.
- **Theme Management (`src/context/ThemeContext.tsx`):**
  - Synchronizes dark/light preference with `<html class="dark">` and `localStorage`.

---

## 3. Authentication & Security Architecture

- **Password Hashing:** `bcryptjs` with cost factor `12` (`BCRYPT_ROUNDS = 12`). Startup checks migrate any legacy unhashed `platformusers` documents non-destructively.
- **JWT Authorization (`JWT_SECRET`):**
  - Signed with `7d` expiry (`signAuthToken`).
  - `getJwtSecret()` throws `AuthConfigError` if `JWT_SECRET` is unset (fail-closed behavior).
  - Student middleware queries MongoDB to reject suspended accounts (`status === 'suspended'` -> `403 ACCOUNT_SUSPENDED`).
- **Production Bootstrapping:**
  - When `NODE_ENV === 'production'`, hardcoded demo credentials are never seeded and in-memory demo fallback login is disabled (`503`). Initial admin creation reads `ADMIN_EMAIL` + `ADMIN_PASSWORD` (minimum `12` characters, excluding default passwords).
- **Ingress Protections:**
  - `trust proxy` enabled cleanly when `NODE_ENV === 'production'` or `TRUST_PROXY === 'true'`.
  - `authRateLimiter` (`40 requests / 5 minutes` per IP) on registration and login endpoints.
  - `stripNoSqlOperators` removes keys beginning with `$` or containing `.` from `req.body` and strips object-valued `req.query` parameters.
  - Upload traversal defense via `safeResolveUploadPath` restricting deletions and reads inside resolved `uploadsRootDirectory`.

---

## 4. AI Architecture (`src/services/geminiService.ts`, `src/controllers/careerController.ts`)

- All `@google/genai` SDK calls execute **strictly server-side**. `GEMINI_API_KEY` is never exposed to Vite (`VITE_*` variables are not used for secrets).
- **Reliability Controls:**
  - Configurable primary/fallback Flash models (`GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL`).
  - Timeout guard (`GEMINI_TIMEOUT_MS`), exponential backoff retries (`GEMINI_MAX_RETRIES`), in-flight promise deduplication, and short TTL response caching.
  - Prompt-injection guard (`PROMPT_INJECTION_GUARD` + `<untrusted_academic_content>` wrapping) on user/PDF-derived prompts.
  - Every AI invocation logs status, latency, cache hit, and error code to `aiusagelogs` (non-blocking) for the Admin AI Monitoring view.

---

## 5. File Upload & Persistent Storage Architecture

- **PDF Notes & PYQs:** Handled via `multer.diskStorage` (50 MB max) into `<UPLOADS_DIR>/notes` and `<UPLOADS_DIR>/pyqs`.
- **AI PDF Summarizer:** Uses `multer.memoryStorage` (20 MB max) so temporary PDF buffers for Gemini summarization never write orphaned files to disk.
- **Validation:** Rejects non-PDF MIME/extensions and inspects file bytes for the `%PDF-` magic header (`hasPdfMagicHeader`), deleting invalid uploads immediately.
- **Configurable Volume Mount (`UPLOADS_DIR`):** Defaults to `./uploads`. When `UPLOADS_DIR` points to an external mounted volume, startup checks copy missing bundled `seed-*.pdf` sample notes non-destructively so default curriculum PDF links continue serving without overwriting uploaded files.

---

## 6. Code Execution Isolation

- Arbitrary student code **never executes** in the Node.js/Express runtime (`child_process` / `eval` / VM execution is intentionally absent).
- Requests go through `POST /api/code/run` -> strict byte/stdin/problem validation -> `executeWithPiston()` HTTP adapter pointing to `PISTON_API_URL`.
- Hidden test cases (`isHidden: true`) are stripped from `GET /api/coding/problems` responses and evaluated server-side only on submission.

---

## 7. Data Lifecycle & Concurrency Flows

1. **Admin Upload Flow:** Admin authenticates -> `/api/admin/notes/upload` or `/api/admin/pyqs/upload` -> Multer stores `.pdf` -> `%PDF-` validated -> metadata saved to `pdfnotes` / `pyqs` -> `attachDynamicCountsToSubjects()` reflects counts live on Student Curriculum & Notes/PYQ Hubs.
2. **Pomodoro & Streak Flow:** Client stores `endTimestampMs` in `localStorage` for reload-safe countdown -> on completion, posts deterministic `sessionKey` to `/api/pomodoro/sessions` -> unique compound index `{ userId, sessionKey }` prevents duplicate inserts -> `/api/progress/overview` aggregates `focussessions`, `quizresults`, `todos`, and `codesubmissions` into daily/weekly metrics and timezone-aware consecutive streaks.

# Architecture Documentation — Smart Study Buddy

> Visual Mermaid diagrams for all core workflows are available in [docs/diagrams/ARCHITECTURE_DIAGRAMS.md](./docs/diagrams/ARCHITECTURE_DIAGRAMS.md).

## 1. High-Level System Architecture

Smart Study Buddy uses a unified Node.js + Express backend (`server.ts`, compiled to `dist/server.cjs` via `esbuild`) serving both:
1. All authenticated/public REST endpoints (`/api/*`), private GridFS media streams (`/api/support/attachments/*`, `/api/pyq-contributions/:id/file`), and public byte-range PDF delivery (`/uploads/*.pdf`).
2. The single-page React 19 + Vite frontend (`dist/`) in production, or Vite HMR middleware in local development.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Client Browser (React 19, Vite 6, React Router v7, Tailwind CSS v4)    │
│  - Route & Panel Lazy Loading (React.lazy + Suspense)                   │
│  - Monaco Code Editor (codingArena lazy chunk)                          │
│  - Safe Markdown AST Renderer (react-markdown + remark-gfm)             │
│  - Local Session State (JWT, Pomodoro wall-clock persistence)           │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ HTTPS / REST JSON / Multipart PDF & PNG
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Express 4 Server (server.ts -> dist/server.cjs)                         │
│  1. Security Headers (X-Frame-Options, nosniff, Referrer-Policy, HSTS)  │
│  2. Origin-Scoped CORS Delegate (same-host, APP_URL, ALLOWED_ORIGINS)   │
│  3. Compression (excluding binary PDF streams) + Boundary NoSQL Strip   │
│  4. Route Rate Limiters (auth, ai, codeRun, pyqContribution, support)   │
│  5. JWT Authentication & RBAC (student vs admin + suspension check)     │
│  6. Multer + pdf-lib / PNG-JPEG-WebP Signature Validation -> GridFS     │
│  7. Graceful Shutdown (SIGTERM/SIGINT -> httpServer.close + Mongoose)   │
└───────┬───────────────────────────────┬──────────────────────┬──────────┘
        │                               │                      │
        ▼                               ▼                      ▼
┌───────────────────────────┐   ┌────────────────────┐   ┌────────────────────┐
│ MongoDB Atlas             │   │ Gemini AI Service  │   │ Execution Sandbox  │
│ (Mongoose 9 · 41 Cols)    │   │ (geminiService.ts) │   │ Judge0 CE Default  │
│ + 3 GridFS File Buckets   │   │ Flash Lite + Retry │   │ / Optional Piston  │
└───────────────────────────┘   └────────────────────┘   └────────────────────┘
```

---

## 2. Frontend Architecture (`src/`)

- **Routing ([src/main.tsx](./src/main.tsx), [src/routes.tsx](./src/routes.tsx)):**
  - Public entrypoints: `/`, `/login`, `/admin` (redirects to `/admin/login`), and `/admin/login`.
  - Student protected route (`StudentProtectedRoute`): `/dashboard` checks JWT expiry client-side and validates active/non-suspended status via `GET /api/auth/me`.
  - Admin protected route (`AdminProtectedRoute`): `/admin/dashboard` validates admin role via `GET /api/auth/admin/me`; logout redirects cleanly to `/admin/login`.
- **Bundle & Code Splitting ([vite.config.ts](./vite.config.ts), [src/App.tsx](./src/App.tsx)):**
  - Vendor chunks split via `manualChunks`: `react-vendor`, `monaco-vendor`, `markdown-vendor`, `ui-vendor`.
  - Heavy modules (`CodingArena`, `PdfViewerModal`, `AdminLayout`, `HelpFeedbackHub`, `PyqHub`, `CareerRoadmaps`, all AI modals, `PomodoroTimer`, `TodoTracker`) load lazily with `<Suspense>` fallbacks.
- **Markdown Security ([src/components/MarkdownRenderer.tsx](./src/components/MarkdownRenderer.tsx)):**
  - Renders GFM headings, lists, tables, inline code, and `highlight.js`-highlighted code blocks with copy buttons purely through React elements (no `dangerouslySetInnerHTML`) and filters link protocols.
- **Theme Management ([src/context/ThemeContext.tsx](./src/context/ThemeContext.tsx)):**
  - Toggles `dark` class on `<html>` across student and admin portals cleanly.

---

## 3. Authentication, RBAC & Data Isolation

- **Password Hashing:** `bcryptjs` cost factor `12` (`BCRYPT_ROUNDS = 12`).
- **JWT Verification:** `getJwtSecret()` fails closed if `JWT_SECRET` is missing; tokens expire in `7d`. `authenticateToken` queries `PlatformUserModel` on non-admin requests to reject suspended accounts (`403 ACCOUNT_SUSPENDED`).
- **Production Initialization:** No default admin passwords or demo accounts are seeded when `NODE_ENV === 'production'`; `ADMIN_EMAIL` + `ADMIN_PASSWORD` (`>=12` chars) securely initialize the first admin.
- **Per-User Ownership:** Student records (`todos`, `studyplans`, `focussessions`, `quizresults`, `codesubmissions`, `roadmapprogresses`, `pyqcontributions`, `supporttickets`, `supportmessages`, `studentfeedbacks`, `studentnotifications`) filter strictly by `req.user.id`.

---

## 4. AI Architecture ([src/services/geminiService.ts](./src/services/geminiService.ts))

- `@google/genai` executes strictly server-side (`GEMINI_API_KEY` never reaches frontend bundles).
- Primary model defaults to `gemini-3.5-flash-lite`, with automatic fallback to `gemini-3.5-flash` on transient HTTP `429`/`502`/`503`/`504` failures.
- Google Search grounding for `industry` Tutor mode is bounded by a `12s` timeout (`withTimeout`); when grounding returns no citations or hits quota limits, the response falls back cleanly with an honest `groundingNote`.
- Prompts isolate untrusted student/PDF content via `PROMPT_INJECTION_GUARD` + `<untrusted_academic_content>` wrappers, and telemetry logs cleanly to `aiusagelogs`.

---

## 5. Persistent GridFS Storage ([src/services/pdfStorageService.ts](./src/services/pdfStorageService.ts))

Three MongoDB GridFS buckets provide restart-safe binary persistence without paid S3/disk dependencies:
1. **`academic_pdfs`:** Public published PDF Notes and approved/faculty PYQs streamed via `/uploads/*.pdf` with HTTP `Range` support (`206 Partial Content`).
2. **`quarantine_pdfs`:** Private unverified student PYQ contributions blocked on `/uploads/_quarantine/*` (`403`) and accessible only via JWT-protected `/api/pyq-contributions/:id/file` (owner or admin).
3. **`support_attachments`:** Private support ticket and feedback screenshots (PNG/JPEG/WebP, magic-byte verified, 5 MB limit) accessible only via JWT-protected `/api/support/attachments/:fileKey` (owner or admin).

---

## 6. Code Execution Isolation (`server.ts`)

- Untrusted student source code **never executes** in Node/Express (`eval` and `child_process` are absent).
- Requests (`POST /api/code/run`) enforce size limits (`MAX_SOURCE_BYTES`, `MAX_STDIN_BYTES`), execution timeouts (`12000ms`), output caps (`16 KB`), and rate limiting (`codeRunLimiter`), proxying cleanly to isolated **Judge0 CE (`https://ce.judge0.com`)** or a configured Piston endpoint.
- Hidden test cases (`isHidden: true`) are stripped by `sanitizePublicProblem()` from public problem listings and masked during `Run Code` / `Submit`.

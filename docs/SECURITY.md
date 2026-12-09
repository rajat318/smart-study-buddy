# Security Policy & Architecture — Smart Study Buddy

This document summarizes the implemented security controls, authentication safeguards, input sanitization, private storage rules, and vulnerability status verified in **Phase 17**.

---

## 1. Authentication & Session Security
- **Password Hashing:** All user passwords in `platformusers` are hashed with `bcryptjs` (`BCRYPT_ROUNDS = 12`). Startup checks migrate any legacy unhashed records non-destructively; Phase 17 DB audit confirmed `0` plaintext passwords across all user records.
- **Fail-Closed JWT Signing:** `getJwtSecret()` throws `AuthConfigError` if `JWT_SECRET` is unset. Tokens expire after `7d` (`signAuthToken`).
- **Suspended Account Rejection:** `authenticateToken` checks MongoDB `PlatformUserModel` status on non-admin requests and immediately rejects suspended accounts with `HTTP 403` (`ACCOUNT_SUSPENDED`).
- **Production Admin Bootstrapping:** When `NODE_ENV === 'production'`, hardcoded demo admin credentials are disabled and never seeded. Initial admin setup uses `ADMIN_EMAIL` + `ADMIN_PASSWORD` (minimum 12 characters, blocking common weak strings).

## 2. Role-Based Access Control (RBAC) & Ownership Isolation
- **Role Enforcement:** Admin endpoints require `verifyAdminToken`, which rejects missing/invalid JWTs (`401`) and non-admin JWTs (`403`).
- **Student Ownership Scoping:** Private records (`todos`, `studyplans`, `focussessions`, `quizresults`, `codesubmissions`, `roadmapprogresses`, `pyqcontributions`, `supporttickets`, `supportmessages`, `studentfeedbacks`, `studentnotifications`) scope every read, update, and delete operation to `req.user.id`. Cross-user access returns `403` or `404`.
- **Private Media & Quarantined PDFs:**
  - Unverified student PYQ uploads reside in GridFS `quarantine_pdfs` (direct `/uploads/_quarantine/*` returns `403`). Only the uploader or an admin can stream `/api/pyq-contributions/:id/file`.
  - Support & feedback screenshots reside in GridFS `support_attachments`. Only the uploader or an admin can fetch `/api/support/attachments/:fileKey` (`Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`).

## 3. Input Validation, Injection & XSS Defense
- **NoSQL Operator Stripping:** `stripNoSqlOperators` removes `$*` keys and `.` paths from incoming `req.body` payloads and deletes `$*` or nested object values from `req.query`.
- **Markdown XSS Protection:** [MarkdownRenderer.tsx](../src/components/MarkdownRenderer.tsx) renders Markdown through `react-markdown` + `remark-gfm` AST components without `dangerouslySetInnerHTML`, disables raw HTML execution, and restricts anchor href protocols (`http:`, `https:`, `mailto:`, relative `#`/`/` paths only).
- **AI Prompt Injection Guard:** User-supplied text, coding descriptions, and extracted PDF text passed to Gemini are cleaned via `sanitizeAcademicText` and wrapped in untrusted XML-style delimiters (`wrapUntrustedAcademicContent` + `PROMPT_INJECTION_GUARD`).
- **HTTP Security Headers & CORS:**
  - `app.disable('x-powered-by')`
  - `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`
  - `Strict-Transport-Security` enabled on HTTPS production traffic (`IS_PRODUCTION && (req.secure || x-forwarded-proto === 'https')`)
  - Origin-allowlisted CORS restricted to same-host, `APP_URL`, and `ALLOWED_ORIGINS` (plus localhost in non-production).

## 4. Upload & Code Sandbox Safety
- **PDF Validation:** Multer restricts uploads to `.pdf` (50 MB max), and `inspectPdfDocument` / `validatePdfBuffer` inspect magic headers (`%PDF-`) and parse document pages with `pdf-lib`.
- **Image Attachment Validation:** Support screenshots allow PNG, JPEG, and WebP up to 5 MB and validate actual binary signatures (`inspectImageBuffer`), rejecting SVG/HTML/`<script>` payloads with `HTTP 400`.
- **Hidden Coding Test Protection:** `sanitizePublicProblem` strips `isHidden` test cases from public problem lists/detail endpoints and masks hidden inputs/outputs on submission responses.
- **No Local Code Execution:** Student code never executes via Node `eval` or `child_process` on the Express server; execution requests proxy strictly to isolated Judge0 CE or a configured remote Piston endpoint.

## 5. Rate Limiting & Dependency / Secret Hygiene
- **Route Rate Limiters:** Dedicated per-actor rate limiters protect auth routes (`40 req / 5 min`), AI endpoints (`aiRateLimiter`: `25 req / min`), code execution (`codeRunLimiter`), PYQ contributions (`pyqContributionRateLimiter`), and support/feedback writes (`supportWriteLimiter`).
- **Dependency Audit:** `npm audit --omit=dev --audit-level=moderate` exits `0` with **0 production vulnerabilities** (note: `monaco-editor@0.58.0` ships an internal copy of DOMPurify `3.4.17` solely for internal editor widgets without unsafe HTML template rendering).
- **Secrets Policy:** `.env` and `.env.local` are git-ignored; `GEMINI_API_KEY`, `MONGODB_URI`, and `JWT_SECRET` live exclusively server-side.

# 50 Project Viva Questions & Verified Answers — Smart Study Buddy

*(All answers strictly match the verified codebase implementation.)*

## Architecture & Stack
1. **What problem does Smart Study Buddy solve?**
   It unifies multi-degree university curricula (`B.Tech`, `BCA`, `Law`, `Multimedia`), verified notes and community PYQs, isolated coding practice, productivity tools, and private student support under one platform so students avoid scattered drives and syllabus-unaware tools.
2. **Why did you serve the React frontend and Express backend from a single Node process (`dist/server.cjs`)?**
   Single-origin hosting on Render eliminates cross-site cookie/CORS complexity, simplifies builds (`npm run build`), provides one `/api/health` check, and avoids maintaining two separate free-tier deployments.
3. **Why did you choose Vite 6 and React 19 with `React.lazy`?**
   Heavy modules like `@monaco-editor/react`, `PdfViewerModal`, `AdminLayout`, and `HelpFeedbackHub` are split into on-demand chunks (`manualChunks` + `React.lazy`), keeping initial JS payload small (`index-*.js` ~59 kB gzip).
4. **How are development mode (`npm run dev`) and production mode (`npm start`) handled in `server.ts`?**
   In development, `server.ts` attaches Vite's dev middleware for instant HMR; in production (`NODE_ENV=production`), Express serves static built files from `dist/` and falls back non-API paths cleanly to `dist/index.html` while keeping `/api/*` returning JSON `404`.
5. **How does the server handle container shutdowns cleanly?**
   `server.ts` handles `SIGTERM` and `SIGINT` signals by closing the HTTP server (`httpServer.close`) and disconnecting Mongoose cleanly before exit.

## Authentication, Security & RBAC
6. **How are passwords stored in MongoDB?**
   Hashed using `bcryptjs` with `BCRYPT_ROUNDS = 12` before persistence. `PlatformUserSchema`'s `toJSON` transform and `sanitizePlatformUser` strip `password` before any response leaves the server.
7. **What happens if `JWT_SECRET` is missing in production?**
   `getJwtSecret()` throws `AuthConfigError` cleanly—authentication fails closed (`HTTP 500`) instead of falling back to an insecure hardcoded default string.
8. **How is admin account creation secured in production without default passwords?**
   When `NODE_ENV=production`, no demo accounts are seeded. If no admin exists, `seedMongoDatabase` initializes one strictly from `ADMIN_EMAIL` + `ADMIN_PASSWORD` environment variables (enforcing >= 12 characters and rejecting known default strings).
9. **How do you ensure a suspended student cannot keep using an existing valid JWT?**
   On non-admin requests, `authenticateToken` queries `PlatformUserModel` (`status` projection) and immediately rejects suspended accounts with `HTTP 403` (`ACCOUNT_SUSPENDED`).
10. **What distinguishes `authenticateToken` from `verifyAdminToken`?**
    `authenticateToken` verifies the JWT signature, expiry (`7d`), and suspension state, whereas `verifyAdminToken` layers an explicit `req.user.role === 'admin'` gate returning `403` for students.
11. **How does the application prevent NoSQL operator injection?**
    Global middleware runs `stripNoSqlOperators` on incoming `req.body` and removes `$`-prefixed keys and nested object query values from `req.query` before Mongoose queries run.
12. **Why is CORS restricted even though bearer tokens are used?**
    CORS delegates only allow same-host requests, `APP_URL`, `ALLOWED_ORIGINS` (plus localhost in dev), preventing unauthorized browser origins from reading responses cleanly.
13. **How do you guarantee student data isolation across endpoints?**
    Every private query (`todos`, `studyplans`, `focussessions`, `quizresults`, `codesubmissions`, `supporttickets`, `studentnotifications`, etc.) filters explicitly using `req.user.id` extracted from the verified JWT—never trusting client-supplied `userId` in request bodies.
14. **How is Markdown rendered safely against Cross-Site Scripting (XSS)?**
    `MarkdownRenderer.tsx` uses `react-markdown` + `remark-gfm` React AST components with no `dangerouslySetInnerHTML`, disables raw HTML parsing, and passes all anchor hrefs through `isSafeExternalUrl` (`http:`, `https:`, `mailto:`, relative `#`/`/` only).
15. **What audit trail exists for administrative actions?**
    All admin logins and mutations invoke `recordAdminAudit`, writing immutable entries (`adminId`, `adminEmail`, `action`, `entityType`, `targetLabel`, `details`, timestamp) to `AdminAuditLogModel`.

## Database, GridFS & Storage
16. **Why did you adopt MongoDB GridFS instead of storing uploads only on Render's local `./uploads` disk?**
    Free Render web services use ephemeral container filesystems that reset on restarts/redeploys. Storing files in MongoDB GridFS keeps notes, PYQs, and support screenshots durable across restarts without adding paid disk or S3 credentials.
17. **What are the three GridFS buckets and how do their permissions differ?**
    `academic_pdfs` serves public published notes/PYQs; `quarantine_pdfs` holds unverified student PYQ contributions privately (owner/admin JWT only); `support_attachments` holds private ticket/feedback PNG/JPEG/WebP screenshots (owner/admin JWT only).
18. **Why does direct access to `/uploads/_quarantine/*` return HTTP 403?**
    Pending student question papers may contain low-quality scans, personal IDs, or copyright/spam issues; blocking `/uploads/_quarantine/*` forces all access through JWT-authenticated `/api/pyq-contributions/:id/file` ownership checks.
19. **How are uploaded PDFs validated before storage?**
    Multer rejects non-`.pdf` files (`50 MB` limit), and `inspectPdfDocument` parses the PDF structurally with `pdf-lib` (verifying `%PDF-` header, valid catalog/pages `pageCount >= 1`, and computing a SHA-256 hash).
20. **How are support screenshot attachments validated against malicious payloads?**
    Multer accepts only PNG/JPEG/WebP (`5 MB` limit), and `inspectImageBuffer` verifies actual binary magic bytes (`89 50 4E 47`, `FF D8 FF`, `RIFF....WEBP`) while blocking SVG/HTML/`<script>` text payloads (`HTTP 400`).
21. **How does the server prevent database overload and duplicate records in Study Plans and Pomodoro?**
    `FocusSessionSchema` enforces a compound unique index `{ userId, sessionKey }`, `TodoSchema` uses a partial unique index `{ userId, sourcePlanTaskKey }` for duplicate-safe Study Plan syncing, and `StudentFeedbackModel` upserts one `overall_review` per student.
22. **What happens if `MONGODB_URI` is missing or drops in production?**
    `requireDatabase` returns `HTTP 503` (`Database unavailable`) cleanly—never falling back silently to stale in-memory arrays in production.
23. **How is HTTP Range PDF streaming implemented?**
    `streamGridFsFileToResponse` parses the `Range: bytes=start-end` header, opens a bounded GridFS download stream (`{ start, end: end + 1 }`), and sends `206 Partial Content` with `Content-Range` and `Accept-Ranges: bytes`.
24. **How does admin content editing invalidate cached data?**
    A middleware on `/api/admin` listens on successful non-GET mutations (`res.statusCode < 400`) and calls `invalidatePublicCatalogCache()` so students immediately see new subjects/resources.
25. **Why does Admin Subject deletion sometimes return `HTTP 409`?**
    Before deleting a subject, the backend checks `PdfNoteModel`, `PyqModel`, `ResourceModel`, and `NoteModel` references and returns `409 Conflict` to prevent orphaned academic records.

## AI Integration (Gemini API — Honest Scope)
26. **Did your team train its own LLM or custom neural network?**
    No. Smart Study Buddy uses Google's pre-trained **Gemini Flash models** via the official `@google/genai` SDK on the server side (`src/services/geminiService.ts`), customized through system instructions, structured JSON output schemas (`Type.OBJECT`), academic profile context, and prompt-injection guards.
27. **Why is `@google/genai` kept strictly in backend code instead of calling Gemini from React?**
    Keeping Gemini server-side protects `GEMINI_API_KEY` from leaking in client bundles (`VITE_*`) and enables centralized rate limiting (`aiRateLimiter`), retries, caching, and telemetry (`AiUsageLogModel`).
28. **Which Gemini models are configured and why?**
    `gemini-3.5-flash-lite` is the primary model (~`1.98s` verified latency), with `gemini-3.5-flash` (~`2.15s`) as fallback after Phase 17 benchmarking showed `gemini-3.6-flash` timed out (`>15s`).
29. **How do you defend AI endpoints against prompt injection inside user notes or uploaded PDFs?**
    Inputs pass through `sanitizeAcademicText`, are enclosed inside `<untrusted_academic_content>` boundaries via `wrapUntrustedAcademicContent`, and run with explicit `PROMPT_INJECTION_GUARD` system instructions instructing the model to treat embedded text strictly as untrusted data.
30. **What are the three AI Academic Mentor modes?**
    **Academic Mode** (syllabus concepts & exam prep), **Practical Mode** (real-world projects & code), and **Industry & Career Mode** (career skills & market context).
31. **What happens when Google Search live grounding is unavailable or quota-limited?**
    `sendTutorTurn` wraps grounded calls in a `12s` `withTimeout` guard; if unavailable or un-cited, it cleanly falls back to ungrounded generation and sets an explicit `groundingNote` stating live web data could not be retrieved—never fabricating live market metrics.
32. **How do you prevent duplicate Gemini billing/quota usage on double-clicks?**
    `geminiService.ts` implements an `inflightRequests` deduplication map for identical concurrent calls plus an in-memory TTL response cache (`responseCache`, max 200 keys) and `25 req/min` `aiRateLimiter`.
33. **How is the Adaptive AI Quiz Engine protected against premature score bugs?**
    Quiz results, explanations, and revision suggestions remain hidden until the student completes/submits the entire attempt, with server-side grading and `attemptId` deduplication.

## Community PYQs, Coding Arena & Judge0 CE
34. **Can students contribute PYQs for subjects not yet in the curated curriculum catalog?**
    Yes. `resolvePyqSubjectMetadata` supports manual `subjectName` (mandatory) and optional `subjectCode` + `universityName`, assigning a safe `custom-...` canonical slug instead of rejecting unrecognized subjects.
35. **How does automatic duplicate detection work for uploaded PYQs?**
    Exact duplicates are blocked immediately (`409 Conflict`) via `SHA-256` hash lookups across both `PyqModel` and queued `PyqContributionModel` records, supplemented by near-duplicate token similarity scoring.
36. **Why does a Community PYQ show "Community Contributed · AI Screened" instead of "Official Verified"?**
    AI screening checks PDF readability, structural integrity, privacy/injection risks, and metadata fit, but AI confidence is not cryptographic proof of university authenticity—so labels stay completely transparent.
37. **Why does Coding Arena never run student code using Node `child_process` or `eval`?**
    Executing untrusted code directly inside the application container would expose `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, filesystem access, and denial-of-service vectors to any user.
38. **How does isolated code execution work in Smart Study Buddy?**
    `POST /api/code/run` validates source size (`MAX_SOURCE_BYTES`), `stdin`, and language, then forwards execution over HTTPS to isolated **Judge0 CE (`https://ce.judge0.com`)** containers (`Python`, `JavaScript`, `C`, `C++`, `Java`) or an optional self-hosted Piston endpoint.
39. **How are hidden coding test cases protected?**
    `sanitizePublicProblem` strips any test case where `isHidden === true` (returning only `hiddenTestCount`), and `POST /api/code/run` masks hidden inputs, expected outputs, and stdout on submission verdicts.
40. **How are Execution Timeouts (TLE) and Compilation Errors handled?**
    Judge0 CE status IDs (`6` Compile Error, `5` Time Limit Exceeded) and non-zero exit codes map cleanly to structured `ExecutionResult` verdicts (`Compilation Error`, `Time Limit Exceeded`, `Runtime Error`, `Wrong Answer`, `Accepted`) persisted in `CodeSubmissionModel`.

## Productivity, Support System & Verification
41. **Why do you no longer show external internship job portals or application tracking?**
    Based on student usability review, the module was simplified from a recruitment board into **Internship & Career Guidance** (playbooks, skill roadmaps, portfolio/cover-letter prep) without external link scraping or fake companies.
42. **How does the Pomodoro timer stay accurate when switching browser tabs or reloading?**
    `PomodoroTimer` computes remaining seconds against persisted `Date.now()` target timestamps in `localStorage` instead of relying purely on `setInterval` ticks, restoring active timers on page refresh and deduplicating MongoDB logs via `sessionKey`.
43. **How is the student Study Streak calculated without fabricating numbers?**
    `/api/progress/overview` aggregates genuine timestamps from `todos` completions, `focussessions`, `quizresults`, and `codesubmissions`, computes consecutive active calendar days (`currentStreak`, `longestStreak`), and resets accurately on missed days.
44. **How do student overall ratings prevent score inflation?**
    Submitting an `overall_review` on `POST /api/feedback` updates (`upserts`) that student's single existing overall review document in `StudentFeedbackModel` instead of appending a new row every time they edit their stars.
45. **How are students notified when an admin replies to a support ticket without paid email/SMS APIs?**
    `POST /api/admin/support/tickets/:id/reply` and status updates automatically create `StudentNotificationModel` documents, displayed by `NotificationBell` in the Navbar with unread count badges and mark-as-read actions.
46. **How is human support kept distinct from the AI Academic Mentor?**
    Human tickets use a separate `SupportTicketModel`/`SupportMessageModel` database queue visible in the Admin Support Console (`AdminSupportManager`), completely independent from `@google/genai`.
47. **What viewport widths and themes were verified in a real browser?**
    Isolated headless Chromium CDP (`verify_phase17_cdp.mjs`) verified `360px`, `390px`, `768px`, `1366px`, and `1920px` with `<=2px` horizontal overflow, Dark/Light `html.dark` theme toggle, and `0` uncaught JavaScript exceptions.
48. **What security vulnerability did `npm audit --omit=dev` check, and what was the result?**
    It audited all runtime production dependencies cleanly and reported **`0` vulnerabilities** (`express@^4.22.3` + `dompurify` override `^3.5.1`).
49. **What bug did real Chromium testing uncover in the Admin Portal during Phase 17?**
    Clicking Logout inside `AdminLayout.tsx` previously called `navigate('/admin')`, which hit the React Router wildcard `* -> /` instead of `/admin/login`. Both `src/main.tsx` (`/admin` redirect) and `AdminLayout.tsx` were fixed cleanly.
50. **What are the current known deployment limitations for free-tier cloud hosting?**
    Render Free containers sleep after ~15 minutes idle (40–60s cold boot), Atlas M0 shares `512 MB` storage across collections/GridFS, public Judge0 CE and Gemini Free APIs enforce rate quotas, and the live Render `APP_URL` requires running the 5-step verification checklist directly on the deployed host.

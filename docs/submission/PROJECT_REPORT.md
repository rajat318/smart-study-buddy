# Academic Project Submission Report — Smart Study Buddy

**Project Title:** Smart Study Buddy — Multi-Degree Academic Preparation, AI Learning, Coding Practice & Support Platform  
**Author / Developer:** Rajat Banerjee  
**Repository:** `https://github.com/rajat318/smart-study-buddy.git`  
**Date:** December 9, 2026

---

## 1. Abstract
**Smart Study Buddy** is a full-stack web application engineered on the MERN + TypeScript stack (React 19, Express 4, MongoDB Atlas with Mongoose 9 and GridFS) to unify semester-wise university study workflows for undergraduate students across **B.Tech**, **BCA Honours**, **Law**, and **Multimedia & Animation**. The platform integrates curriculum management, verified PDF Notes and community-contributed AI-screened Previous Year Question Papers (PYQs), server-side Google Gemini AI study assistants, an isolated multi-language Coding Arena (`Python`, `JavaScript`, `C`, `C++`, `Java`) via Judge0 CE, productivity tracking (Pomodoro, To-Do, Career Roadmaps, Streak Analytics), and a private Support Ticket & Feedback Center under strict JWT role-based access control (`student` and `admin`).

---

## 2. Problem Statement
Undergraduate students typically rely on disorganized file shares for notes, unverified examination papers lacking subject/year attribution, standalone timers/checklists disconnected from syllabi, and generic AI chatbots that do not understand degree, specialization, or semester context. Simultaneously, faculty administrators lack a centralized dashboard to curate multi-degree curricula, store PDFs durably across cloud restarts, moderate community PYQ uploads, monitor AI latency/quotas, and resolve student issues privately.

---

## 3. Objectives
- Centralize verified curricula, notes, PYQs, and learning resources for 4 undergraduate degree families (**B.Tech**, **BCA**, **Law**, **Multimedia**).
- Enforce persistent, restart-safe document and image storage using MongoDB GridFS (`academic_pdfs`, `quarantine_pdfs`, `support_attachments`) rather than ephemeral container disks.
- Provide syllabus-aware Gemini AI learning tools (Mentor, Quiz Engine, Summarizer, Practice Paper, Study Planner, Career Guidance) securely from the server side without exposing credentials.
- Enable isolated in-browser coding practice without ever running untrusted student code on the Express server or leaking hidden test cases.
- Empower students and administrators with private human support ticketing (`TKT-...`), upserted experience reviews, in-app notifications, and audit logs.

---

## 4. Scope
The system covers authenticated student and faculty admin workflows across desktop (`1920px`/`1366px`), tablet (`768px`), and mobile (`360px`/`390px`) browsers in both Light and Dark themes. External email/SMS alerting, paid object storage tiers, and unauthorized third-party scraping are excluded by design to preserve zero-cost free-tier compatibility and institutional governance.

---

## 5. Existing System and Limitations
- **Scattered Resources:** Drive links and messaging groups lack degree/semester filters and break silently over time.
- **Unmoderated PYQs & Security Gaps:** Sharing files directly risks duplicates, mislabeled semesters, corrupt scans, and privacy leaks.
- **Unsafe Code Runners:** Naive academic tools either disable execution completely or risk server security by running untrusted code in-process.
- **Ephemeral Hosting Filesystems:** Free PaaS web containers wipe local `./uploads` folders upon redeploy unless backed by database binary storage or paid persistent volumes.

---

## 6. Proposed System
Smart Study Buddy replaces fragmented workflows with a unified REST + SPA architecture where every academic record, user task, quiz attempt, coding submission, roadmap milestone, PDF, and support message is stored cleanly in MongoDB Atlas (`41` collections + `3` GridFS binary buckets). Heavy UI modules (Monaco Editor, Markdown syntax highlighter, PDF Viewer, Admin Console, Help Center) load lazily to optimize initial load speed, while all AI prompts and external code execution requests pass through strict backend validation, rate limits, and isolation wrappers.

---

## 7. Functional Requirements
1. **Authentication & RBAC:** Student registration/login/logout (`/login`), fail-closed admin portal (`/admin/login`), `7d` JWT tokens, and mid-session suspension enforcement (`403`).
2. **Academic Hub:** Degree/specialization/semester selection, PDF inline range streaming, upload validation, and subject CRUD with cache invalidation.
3. **Community PYQ Archive:** Manual/catalog subject entry, SHA-256 duplicate blocking, private quarantine (`quarantine_pdfs`), Gemini verification, `My Contributions`, and Admin moderation/publication.
4. **AI Suite:** 3-mode AI Mentor (`academic`, `practical`, `industry`), Adaptive Quiz Engine (final-only scoring), PDF/text Summarizer, AI Practice Paper, and Study Plan generator + To-Do sync.
5. **Coding & Career Modules:** 5-language Monaco IDE + Judge0 CE execution, Socratic AI Mentor, Career Roadmaps milestone tracking, contextual Resources, and degree-specific Internship Guidance.
6. **Productivity & Support:** Pomodoro timer with reload recovery, To-Do filters/stats, Progress & Streaks, `TKT-...` support tickets, private PNG/JPEG/WebP attachments, 1–5 star upserted reviews, and unread Notification Bell.

---

## 8. Non-Functional Requirements
- **Security:** `bcryptjs` (12 rounds), NoSQL operator stripping, AST-only Markdown XSS defense, strict origin CORS, magic-byte file verification (`pdf-lib` + PNG/JPEG/WebP headers), private media access control, `0` `npm audit --omit=dev` vulnerabilities.
- **Performance:** Route & vendor chunk splitting (`index-*.js` `59.31 kB` gzip), HTTP gzip compression (bypassed safely on range PDF streams), in-memory public catalog & AI TTL caching, server startup + DB connection in `~2.6s`, `/api/health` in `10ms`.
- **Reliability & Maintainability:** TypeScript (`tsc --noEmit` `0` errors), graceful `SIGTERM`/`SIGINT` shutdown, fail-closed `503` without DB in production, and automatic AI model fallback (`gemini-3.5-flash-lite` -> `gemini-3.5-flash`).

---

## 9. Software and Hardware Requirements
- **Software Requirements:** Node.js `v20+` (tested on `v22.18.0`), npm `10+`, MongoDB `6+` / Atlas M0, Google Gemini API Key, modern Chromium/Edge/Firefox browser, TypeScript `5.8`, React `19`, Express `4.22`, Mongoose `9.9`.
- **Hardware Requirements (Development / Hosting):** Minimum 1 vCPU, 512 MB RAM (Render Free web service tier + MongoDB Atlas M0 512 MB free storage), ~500 MB free disk space for local build tooling.

---

## 10. System Architecture
A single Node.js + Express bundle (`dist/server.cjs`) serves both the static compiled Vite SPA (`dist/`) and JSON/Multipart REST endpoints under `/api/*`, connecting to MongoDB Atlas (database + 3 GridFS buckets), Google Gemini API via `@google/genai`, and Judge0 CE via HTTPS REST. Detailed Mermaid diagrams are provided in [../diagrams/ARCHITECTURE_DIAGRAMS.md](../diagrams/ARCHITECTURE_DIAGRAMS.md).

---

## 11. Module Descriptions
- **Curriculum & Notes (`SemesterView`, `NotesHub`, `PdfViewerModal`):** Filters syllabus units by degree/specialization/semester and renders markdown notes or GridFS byte-range PDFs cleanly.
- **PYQ Hub & Moderation (`PyqHub`, `AdminPyqManager`):** Separates official/community PYQs from AI Practice Papers and enforces quarantine review before publication.
- **AI Suite (`AiTutorChatModal`, `AiQuizGeneratorModal`, `AiNoteSummarizerModal`, `AiQuestionPaperModal`, `AiStudyPlannerModal`):** Centralized in `src/services/geminiService.ts` with schema validation and telemetry logging (`aiusagelogs`).
- **Coding Arena (`CodingArena`):** Integrates `@monaco-editor/react`, problem filters, `MarkdownRenderer`, Judge0 CE execution (`src/server`), and MongoDB `CodeSubmissionModel`.
- **Productivity & Support (`PomodoroTimer`, `TodoTracker`, `StudentProgressDashboard`, `HelpFeedbackHub`, `NotificationBell`, `AdminSupportManager`):** Complete student productivity, streak calculation, ticket threads, rating analytics, and real-time notification badges.

---

## 12. Database Design
Implemented in `src/models/schemas.ts` across `41` MongoDB collections (documented completely in [DATABASE_SCHEMA.md](../DATABASE_SCHEMA.md)), enforcing partial/compound uniqueness (`sessionKey`, `sourcePlanTaskKey`, `{ userId, roadmapId }`) and per-user data ownership across all private entities.

---

## 13. Implementation Methodology
Iterative agile modular engineering (`Phases 1–18`) with incremental TypeScript type verification (`npm run lint`), production Vite/esbuild bundling (`npm run build`), non-destructive schema preservation, isolated database test fixtures with automatic cleanup, and per-phase conventional Git commits (`https://github.com/rajat318/smart-study-buddy.git`).

---

## 14. Testing Methodology and Actual Results
All verification ran directly against the compiled production build (`NODE_ENV=production node dist/server.cjs`):
- **Type Check & Build:** `npm run lint` & `npm run build` exited `0`.
- **Isolated Chromium CDP E2E (`verify_phase17_cdp.mjs`):** Passed across `360px`, `390px`, `768px`, `1366px`, `1920px` viewports, dark/light themes, PDF modal, To-Do creation, Coding Arena, Help & Support ticket submit, student logout, `/admin` -> `/admin/login` login, and Admin Support queue (`0` uncaught JS exceptions).
- **Coding Arena & AI Suite (`verify_phase17_code_and_ai.mjs`):** Verified fail-closed `503` without DB, cache invalidation, live Judge0 CE `Accepted` runs for `Python`, `JS`, `C`, `C++`, `Java` + `Compilation Error` + `Wrong Answer` persistence, and `200` on all 5 tested AI endpoints.
- **Domain Regression Suites (`verify_support_feedback.mjs`, `verify_post_deploy_all_8.mjs`, `verify_phase15_all.mjs`, `verify_phase10.mjs`):** All passed, proving zero-disk GridFS restart durability, cross-user `403` isolation, duplicate protections, and streak calculations.
- **Live Production Verification (`https://smart-study-buddy-1-8v08.onrender.com`):** Passed end-to-end (`verify_live_render_p17.mjs`): `/api/health` (`200`, warm `274ms`), HSTS/CORS strict origin checks, SPA nested routes, GridFS PDF (`Range 206`), To-Do/Roadmap persistence, Judge0 CE Python execution, Gemini AI chat-tutor, Support Ticket + private GridFS PNG, Feedback & Admin `401`/`403` RBAC isolation.
- **External Service Notes:** Live Google Search grounding returned ungrounded fallback notices on current quota.

---

## 15. Security Implementation
Covered end-to-end in [SECURITY.md](../SECURITY.md): `bcryptjs` (`12` rounds), fail-closed JWT, RBAC & ownership guards, boundary NoSQL stripping, AST Markdown XSS mitigation, `pdf-lib` & PNG/JPEG/WebP magic-byte verification, rate limiters, hidden test stripping, `0` `npm audit --omit=dev` advisories, and `0` tracked secrets.

---

## 16. Limitations
1. Google Search live web grounding depends on active Gemini API quota/plan support and gracefully displays an honest disclaimer when unavailable.
2. Public Judge0 CE is rate-limited under heavy traffic unless a dedicated Judge0/Piston instance is configured.
3. Free Render tier exhibits cold-start sleep delays (~40–60s), and MongoDB Atlas M0 shares `512 MB` storage across collections and GridFS files.
4. Manual live smoke checks for future releases are documented in [TESTING.md](../TESTING.md).

---

## 17. Future Scope
- Verified SMTP / Web Push email notifications for support replies.
- Dedicated self-hosted code grading worker cluster for institutional contests.
- Pluggable S3 / Cloudflare R2 object storage adapter for multi-gigabyte media archives.
- Student study-group collaboration rooms and analytics exports.

---

## 18. Conclusion
Smart Study Buddy successfully achieves its engineering goal of delivering an integrated, secure, and mobile-responsive academic platform across technical and non-technical degrees without paid infrastructure dependencies, backed by full TypeScript compilation, zero production dependency advisories, automated API & restart persistence suites, and real Chromium UI verification.

---

## 19. References
- React Documentation (`react.dev`) & TypeScript Handbook (`typescriptlang.org`)
- Express.js (`expressjs.com`) & Mongoose ODM / GridFS Documentation (`mongoosejs.com`, `mongodb.com/docs`)
- Google Gemini API (`ai.google.dev`) & `@google/genai` SDK
- Judge0 CE Open-Source Execution System (`ce.judge0.com`, `github.com/judge0/judge0`)
- OWASP Web Security & Cheat Sheet Series (`cheatsheetseries.owasp.org`)

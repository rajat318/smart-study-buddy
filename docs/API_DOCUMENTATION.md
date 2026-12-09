# REST API Documentation — Smart Study Buddy

**Base URL:** `http://localhost:3000` (development) or `https://<your-deployed-host>`  
**Content Type:** `application/json` (or `multipart/form-data` for PDF and screenshot uploads)  
**Authentication Header:** `Authorization: Bearer <jwt_token>`

---

## 1. Health & Readiness

| Method | Endpoint | Auth | Purpose | Status Codes |
|---|---|---|---|---|
| `GET` | `/api/health`, `/healthz` | Public | Server readiness (`ok` / `degraded`), MongoDB connection state, AI & coding sandbox config status | `200`, `503` |

---

## 2. Authentication & Profile

| Method | Endpoint | Auth | Rate Limit | Purpose |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Public | `40 / 5 min` | Register student account (`bcryptjs` 12 rounds) and return user + 7d JWT |
| `POST` | `/api/auth/login` | Public | `40 / 5 min` | Authenticate student (`403 ACCOUNT_SUSPENDED` if suspended) |
| `POST` | `/api/auth/admin/login` | Public | `40 / 5 min` | Authenticate admin and log `ADMIN_LOGIN` in `adminauditlogs` |
| `POST` | `/api/auth/logout` | Public | — | Stateless acknowledgment endpoint |
| `GET` | `/api/auth/me` | Student JWT | — | Return current authenticated student profile |
| `PUT` | `/api/auth/profile` | Student JWT | — | Update degree, specialization, semester, college, targetCareer |
| `GET` | `/api/auth/admin/me` | Admin JWT | — | Verify admin session and return admin profile |

---

## 3. Curriculum, Notes, PYQs & Learning Resources

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/curriculum/degrees` | Public | Cached list of supported degree programs & specializations |
| `GET` | `/api/curriculum/subjects` | Optional JWT | List subjects filtered by `degreeId`, `specializationId`, `semester` with live `notesCount` / `pyqCount` |
| `GET` | `/api/semesters` | Public | List semester configs for `degreeId` |
| `GET` | `/api/subjects` / `/api/subjects/:id` | Public | List or inspect subjects |
| `GET` | `/api/notes` | Optional JWT | Combined markdown & faculty PDF notes with search, subject, degree, semester, module filters |
| `POST` | `/api/notes/:id/like` | Student JWT | Toggle/record duplicate-safe note like |
| `GET` | `/api/pyqs` | Public | Search/filter published PYQs by `degreeId`, `semester`, `subjectId`, `examYear`, `examType` |
| `POST` | `/api/pyqs/contribute` | Student JWT | Submit PDF paper (supports manual subject/university entry) into private GridFS quarantine & AI screening (`pyqContributionRateLimiter`) |
| `GET` | `/api/pyqs/my-contributions` | Student JWT | List own PYQ contributions and status summary stats |
| `GET` | `/api/pyq-contributions/:id/file` | Owner / Admin JWT | Stream private quarantined PDF (`403` to other users; `/uploads/_quarantine/*` returns `403`) |
| `PUT` / `DELETE` | `/api/pyq-contributions/:id` | Owner JWT | Edit metadata (non-published) or withdraw submission |
| `POST` | `/api/pyq-contributions/:id/retry` | Owner JWT | Retry AI screening when `Pending Verification` / `Verification Failed` |
| `POST` | `/api/pyqs/:id/report` | Student JWT | Report an issue on a published PYQ |
| `GET` | `/api/resources` & `/api/resources/recommended` | Public | Contextual curriculum resource matching & filtering |
| `GET` | `/api/roadmaps` | Public | List career roadmaps (`degreeId` filter optional) |
| `GET` / `PUT` | `/api/roadmaps/progress` | Student JWT | Fetch or persist student milestone completion |
| `GET` | `/uploads/*` | Public | Stream published PDFs via disk or GridFS `academic_pdfs` (`200` / `206` Range) |

---

## 4. Gemini AI Endpoints (`aiRateLimiter`)

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/ai/generate-quiz` | Optional JWT | Generate curriculum-aligned MCQ quiz (persisted in `quizzes`) |
| `POST` | `/api/ai/summarize-notes` | Optional JWT | Summarize `noteText` OR uploaded/stored PDF (`multipart/form-data`, max 20 MB) |
| `POST` | `/api/ai/generate-questions` | Public + Rate Limit | Generate practice question paper + marking guidance (simulated exam paper) |
| `POST` | `/api/ai/generate-study-plan` | Optional JWT | Generate structured 4-week study plan (`studyplans` when signed in) |
| `POST` | `/api/ai/chat-tutor` | Public + Rate Limit | Multi-turn mentor supporting `academic`, `practical`, and `industry` modes + follow-up history |
| `POST` | `/api/code/ai-help` | Public + Rate Limit | Socratic coding assistance (`debug`, `hint`, `complexity`, `optimize`) |
| `POST` | `/api/career/guidance` | Public + Rate Limit | Skill-gap analysis & degree career advisory (`careerController.ts`) |
| `POST` | `/api/ai/generate-cover-letter` | Public + Rate Limit | Outreach email & formal ATS cover letter drafting |
| `GET` | `/api/career/academic-roadmap` | Public | Structured static academic roadmap data for degree/specialization/semester |

---

## 5. Productivity, Quizzes, Coding & Progress

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/quizzes` & `/api/quizzes/:id` | Public | List/fetch quizzes |
| `GET` | `/api/quizzes/results` | Student JWT | Fetch authenticated student's past quiz scores |
| `POST` | `/api/quizzes/submit` | Student JWT | Score submission server-side (with `attemptId` deduplication) |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/todos` & `/api/todos/:id` | Student JWT | User-isolated To-Do CRUD (`priority`, `category`, `dueDate`) |
| `PATCH` | `/api/todos/:id/toggle` | Student JWT | Toggle task completion & `completedAt` |
| `GET` / `POST` | `/api/pomodoro/sessions` | Student JWT | Daily/weekly focus totals & duplicate-safe session logging (`sessionKey`) |
| `GET` / `POST` / `DELETE` | `/api/study-plans` & `/api/study-plans/:id` | Student JWT | Manage saved study plans |
| `PATCH` | `/api/study-plans/:id/progress` | Student JWT | Update completed topic keys / weeks |
| `POST` | `/api/study-plans/:id/sync-todo` | Student JWT | Duplicate-safe sync from study plan tasks into `todos` |
| `GET` | `/api/progress/overview` | Student JWT | Consolidated dashboard analytics & genuine timezone-aware study streaks |
| `GET` | `/api/code/status` | Public | Report Judge0 CE / custom Piston sandbox availability & language list |
| `POST` | `/api/code/run` | Optional JWT (`isSubmit` requires JWT) | Execute code cleanly via isolated remote Judge0 CE / Piston (`codeRunLimiter`) |
| `GET` | `/api/coding/problems` & `/api/coding/problems/:id` | Public | Fetch coding problems (`hiddenTestCount` only; hidden cases stripped) |
| `GET` | `/api/coding/progress` | Student JWT | Solved IDs & Easy/Medium/Hard progress summary |
| `GET` | `/api/coding/submissions` | Student JWT | Student's coding submission history |

---

## 6. Help, Support Tickets, Reviews & In-App Notifications

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/support/tickets` | Student JWT | Create ticket (`TKT-...`, optional PNG/JPEG/WebP screenshot, 3-min duplicate guard, `supportWriteLimiter`) |
| `GET` | `/api/support/tickets` & `/api/support/tickets/:id` | Student JWT (Owner) | List own tickets or read ticket + ordered messages (`403` cross-user) |
| `POST` | `/api/support/tickets/:id/messages` | Student JWT (Owner) | Send follow-up message (with optional screenshot) on non-resolved ticket |
| `POST` | `/api/support/tickets/:id/reopen` | Student JWT (Owner) | Reopen a `Resolved` or `Closed` own ticket |
| `GET` | `/api/support/attachments/:fileKey` | Owner / Admin JWT | Stream private GridFS screenshot (`Cache-Control: private, no-store`, `403` otherwise) |
| `POST` | `/api/feedback` | Student JWT | Submit/upsert single `overall_review` (1–5 stars, no count inflation) or submit `module_feedback` / `feature_request` |
| `GET` | `/api/feedback/my` | Student JWT | Return own overall review + feedback/suggestion history |
| `GET` | `/api/notifications` | Student JWT | Return newest student notifications + `unreadCount` |
| `PATCH` | `/api/notifications/:id/read` | Student JWT (Owner) | Mark single notification read and return updated `unreadCount` |
| `POST` | `/api/notifications/read-all` | Student JWT | Mark all unread notifications for `req.user.id` read |

---

## 7. Admin Management Endpoints (`verifyAdminToken`)

- **Overview, Telemetry & Audit:** `GET /api/admin/analytics`, `GET /api/admin/ai-monitoring`, `GET /api/admin/audit-logs`
- **Students:** `GET /api/admin/students`, `PATCH /api/admin/students/:id/status`, `DELETE /api/admin/students/:id`
- **Academics & Content:** Full CRUD on `/api/admin/degrees*`, `/api/admin/semesters*`, `/api/admin/subjects*`, `/api/admin/resources*`, `/api/admin/roadmaps*`, `/api/admin/problems*`, `/api/admin/notes*` (`upload`, `put`, `delete`), `/api/admin/pyqs*` (`upload`, `put`, `delete`)
- **PYQ Moderation:** `GET/PUT /api/admin/pyqs/settings`, `GET /api/admin/pyq-contributions`, `PUT /api/admin/pyq-contributions/:id/metadata`, `POST /api/admin/pyq-contributions/:id/approve|reject`, `POST /api/admin/pyqs/:id/unpublish`, `GET/PATCH /api/admin/pyq-reports*`
- **Support & Feedback Triage:** `GET /api/admin/support/tickets`, `GET /api/admin/support/tickets/:id`, `POST /api/admin/support/tickets/:id/reply` (creates `StudentNotification`), `PATCH /api/admin/support/tickets/:id`, `GET /api/admin/support/feedback`, `PATCH /api/admin/support/feedback/:id`

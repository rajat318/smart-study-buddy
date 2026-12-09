# REST API Documentation — Smart Study Buddy

**Base URL:** `http://localhost:3000` (development) or `https://<your-deployed-host>`  
**Content Type:** `application/json` (or `multipart/form-data` for PDF uploads)  
**Authentication Header:** `Authorization: Bearer <jwt_token>`

---

## 1. Health & Readiness

| Method | Endpoint | Auth | Purpose | Status Codes |
|---|---|---|---|---|
| `GET` | `/api/health`, `/healthz` | Public | Reports server status (`ok` / `degraded`), DB readiness, AI config state, custom sandbox state, and upload directory mode | `200`, `503` |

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
| `GET` | `/api/curriculum/degrees` | Public | List all degree programs & specializations |
| `GET` | `/api/curriculum/subjects` | Public | List subjects filtered by `degreeId`, `specializationId`, `semester` with live `notesCount` / `pyqCount` |
| `GET` | `/api/semesters` | Public | List semester configs for `degreeId` |
| `GET` | `/api/subjects` / `/api/subjects/:id` | Public | List or inspect subjects |
| `GET` | `/api/notes` | Public | Combined markdown & faculty PDF notes with search, subject, degree, semester, module filters |
| `POST` | `/api/notes/:id/like` | Student JWT | Increment note like counter |
| `GET` | `/api/pyqs` | Public | Search/filter published PYQ papers by `degreeId`, `semester`, `subjectId`, `examYear`, `examType` (redacts emails/internal paths) |
| `POST` | `/api/pyqs/contribute` | Student JWT | Submit PDF question paper to private quarantine for structural, duplicate & Gemini verification (`multipart/form-data`, rate-limited) |
| `GET` | `/api/pyqs/my-contributions` | Student JWT | List authenticated student's PYQ contributions and status summary stats |
| `GET` | `/api/pyq-contributions/:id/file` | Owner / Admin JWT | Stream private quarantined PDF (`403` to other users; `/uploads/_quarantine/*` blocked with `403`) |
| `PUT` / `DELETE` | `/api/pyq-contributions/:id` | Student JWT (Owner) | Edit metadata (non-published only) or withdraw submission (`409` if already published) |
| `POST` | `/api/pyq-contributions/:id/retry` | Student JWT (Owner) | Safely retry AI screening for `Pending Verification` / `Verification Failed` contributions |
| `POST` | `/api/pyqs/:id/report` | Student JWT | Report an issue (e.g. wrong subject, blurry scan, privacy concern) on a published PYQ |
| `GET` | `/api/resources` | Public | Search/filter learning resources |
| `GET` | `/api/roadmaps` | Public | List career roadmaps (`degreeId` filter optional) |
| `GET` / `PUT` | `/api/roadmaps/progress` | Student JWT | Fetch or persist student milestone completion |
| `GET` | `/uploads/*` | Public | Serve validated PDF files (returns JSON `404` if missing) |

---

## 4. Gemini AI Endpoints (`aiRateLimiter`)

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/ai/generate-quiz` | Optional JWT | Generate curriculum-aligned MCQ quiz (persisted in `quizzes`) |
| `POST` | `/api/ai/summarize-notes` | Optional JWT | Summarize text OR uploaded/stored PDF (`multipart/form-data`, max 20 MB in memory) into summary + flashcards |
| `POST` | `/api/ai/generate-questions` | Public + Rate Limit | Generate practice question paper + marking guidance (simulated exam paper) |
| `POST` | `/api/ai/generate-study-plan` | Optional JWT | Generate structured 4-week study plan (`weeks` saved to `studyplans` when signed in) |
| `POST` | `/api/ai/chat-tutor` | Public + Rate Limit | Multi-turn academic tutor accepting `message`, `history`, `degreeId`, `specialization`, `semester`, `subject` |
| `POST` | `/api/code/ai-help` | Public + Rate Limit | Socratic coding assistance (`explain`, `hint`, `optimize`) |
| `POST` | `/api/career/guidance` | Public + Rate Limit | Skill-gap analysis & career roadmap advisory (`careerController.ts`) |
| `POST` | `/api/ai/generate-cover-letter` | Public + Rate Limit | Outreach email subject/body + formal ATS cover letter |
| `GET` | `/api/career/academic-roadmap` | Public | Structured static academic roadmap data for degree/specialization/semester |

All AI endpoints return sanitized errors cleanly (`503 AI_NOT_CONFIGURED` if `GEMINI_API_KEY` missing, `429` if rate-limited, `502`/`504` on upstream issues).

---

## 5. Productivity, Quizzes & Progress

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/quizzes` & `/api/quizzes/:id` | Public | List quizzes & fetch quiz |
| `GET` | `/api/quizzes/results` | Student JWT | Fetch authenticated student's past quiz scores |
| `POST` | `/api/quizzes/submit` | Student JWT | Score submission server-side and save to `quizresults` |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/todos` & `/api/todos/:id` | Student JWT | Full To-Do CRUD (`priority`, `category`, `dueDate`) scoped to `req.user.id` |
| `PATCH` | `/api/todos/:id/toggle` | Student JWT | Toggle task completion & set `completedAt` |
| `GET` / `POST` | `/api/pomodoro/sessions` | Student JWT | Fetch daily/weekly focus totals & save deduplicated session (`sessionKey`) |
| `GET` / `POST` / `DELETE` | `/api/study-plans` & `/api/study-plans/:id` | Student JWT | Manage saved AI/manual study plans |
| `PATCH` | `/api/study-plans/:id/progress` | Student JWT | Toggle study plan topic/week completion |
| `POST` | `/api/study-plans/:id/sync-todo` | Student JWT | Duplicate-safe sync from study plan topics into `todos` |
| `GET` | `/api/progress/overview` | Student JWT | Consolidated analytics (`todos`, `pomodoro`, `quizzes`, `coding`, `studyPlans`) & timezone-aware streak |

---

## 6. Coding Arena & Internships

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/code/status` | Public | Report isolated sandbox (Judge0 CE / custom Piston) reachability, limits, and supported languages |
| `POST` | `/api/code/run` | Optional JWT (`isSubmit` requires JWT) | Validate code/language/limits & execute in isolated remote Judge0 CE or custom Piston (`503` if unreachable) |
| `GET` | `/api/coding/problems` & `/api/coding/problems/:id` | Public | Fetch coding problems (`hiddenTestCount` only; hidden cases stripped) |
| `GET` | `/api/coding/progress` | Student JWT | Solved IDs & Easy/Medium/Hard progress summary |
| `GET` | `/api/coding/submissions` | Student JWT | Authenticated user's code submission history |
| `GET` | `/api/internships` & `/api/internships/:id` | Public | Filter internships (`degreeCategory`, `workMode`, `isPaid`, search, `includeExpired`) |
| `GET` / `POST` / `DELETE` | `/api/internships/bookmarks` | Student JWT | Bookmark/unbookmark internships |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/internships/applications` | Student JWT | 5-stage Kanban tracker (`Saved`, `Applied`, `Interview`, `Selected`, `Rejected`) |

---

## 7. Admin Management API (`/api/admin/*`) — Admin JWT Required (`403` for Students)

- **Analytics & Governance:** `GET /api/admin/analytics`, `GET /api/admin/ai-monitoring`, `GET /api/admin/audit-logs`, `GET /api/admin/students`, `PATCH /api/admin/students/:id/status`, `DELETE /api/admin/students/:id`
- **Degrees & Semesters:** `GET/POST/PUT/DELETE /api/admin/degrees` & `/api/admin/semesters` (duplicate checks + linked deletion `409` guards)
- **Subjects, Notes, PYQs, Resources & Roadmaps:** CRUD on `/api/admin/subjects`, `/api/admin/resources`, `/api/admin/roadmaps`, multipart upload + edit/delete on `/api/admin/notes/upload` (`/api/admin/notes/:id`) and `/api/admin/pyqs/upload` (`/api/admin/pyqs/:id`)
- **Community PYQ Moderation & Reports:** `GET/PUT /api/admin/pyqs/settings` (auto-publish toggle), `GET /api/admin/pyq-contributions`, `PUT /api/admin/pyq-contributions/:id/metadata`, `POST /api/admin/pyq-contributions/:id/approve`, `POST /api/admin/pyq-contributions/:id/reject`, `POST /api/admin/pyqs/:id/unpublish`, `GET /api/admin/pyq-reports`, `PATCH /api/admin/pyq-reports/:id`
- **Coding & Internships:** `GET/POST/PUT/DELETE /api/admin/problems` & `/api/admin/internships`

Unknown `/api/*` paths in production return `404 { "error": "API endpoint not found." }`.

# Database Schema Documentation — Smart Study Buddy

All persistent data is managed with **Mongoose 9** (`src/models/schemas.ts`) backed by MongoDB (24 canonical collections). Every user-owned collection scopes queries and mutations by authenticated `userId` (`req.user.id`).

---

## 1. Collection Inventory

| Collection | Model | Purpose | Key Unique / Compound Indexes |
|---|---|---|---|
| `platformusers` | `PlatformUserModel` | Student & Admin accounts (`bcryptjs` hashes, suspension status) | `id` (unique), `email` (unique), `status` |
| `degrees` | `DegreeModel` | Supported degree programs & embedded specializations | `id`, `degreeId` |
| `semesterconfigs` | `SemesterConfigModel` | Semester metadata per degree (`recordType: 'semester'`) & sync markers | `id`, `semesterId` (sparse), `degreeId` |
| `subjects` | `SubjectModel` | Syllabus units, credits, topics, and track mapping | `id`, `subjectId`, `degreeId`, `specializationId`, `semester` |
| `notes` | `NoteModel` | Rich markdown notes & seeded sample PDF note references | `id`, `noteId`, `subjectId`, `degreeId`, `semester` |
| `pdfnotes` | `PdfNoteModel` | Admin-uploaded PDF Notes metadata (`fileUrl`, `fileSize`, `module`) | `_id`, `subjectId` |
| `pyqs` | `PyqModel` | Published PYQs (`examYear`, `examType`, `sourceType`, `universityName`, `fileHash`, `fileUrl`) | `id` (unique), `degreeId`, `semester`, `subjectId`, `fileHash` |
| `pyqcontributions` | `PyqContributionModel` | Quarantined student PYQ submissions, AI screening findings & moderation trail | `id` (unique), `contributorId`, `status`, `fileHash`, `submittedAt` |
| `pyqreports` | `PyqReportModel` | Student-submitted issue reports on published PYQs & triage status | `id` (unique), `pyqId`, `reporterId`, `status` |
| `resources` | `ResourceModel` | External learning links, reference books, and derived YouTube embeds | `id`, `resourceId`, `subjectId`, `degreeId`, `semester` |
| `quizzes` | `QuizModel` | Curated and AI-generated MCQ question sets | `id` (unique), `subjectId`, `degreeId` |
| `quizresults` | `QuizResultModel` | Student quiz attempt history and percentage scores | `id` (unique), `userId`, `quizId` |
| `todos` | `TodoModel` | Student tasks with priority, category, dueDate, and study plan source key | `id` (unique), `{ userId, sourcePlanTaskKey }` (unique partial index) |
| `studyplans` | `StudyPlanModel` | Personalized 4-week study plans & completed task tracking | `id` (unique), `userId` |
| `focussessions` | `FocusSessionModel` | Pomodoro focus & break completions with duplicate protection | `id` (unique), `{ userId, sessionKey }` (unique compound) |
| `roadmaps` | `CareerRoadmapModel` | Career path roadmaps, key skills, and milestones | `id` (unique), `degreeId` |
| `roadmapprogresses` | `RoadmapProgressModel` | Student milestone completion state per career roadmap | `{ userId, roadmapId }` (unique compound) |
| `problems` | `ProblemModel` | Coding Arena problems, multi-language starter code, and visible/hidden test cases | `id` (unique), `slug` (unique), `difficulty`, `category`, `degreeTrack` |
| `codesubmissions` | `CodeSubmissionModel` | Authenticated student code submissions, verdicts, latency, memory | `id` (unique), `userId`, `problemId` |
| `internshipopportunities` | `InternshipOpportunityModel` | Curated/admin internship listings with sample/verified metadata | `id` (unique), `degreeCategory`, `workMode`, `isPaid`, `isSample` |
| `internshipbookmarks` | `InternshipBookmarkModel` | Saved internship bookmarks per student | `id` (unique), `userId`, `internshipId` |
| `userapplications` | `UserApplicationModel` | Student Kanban internship application tracker & interview rounds | `id` (unique), `userId`, `status` |
| `adminauditlogs` | `AdminAuditLogModel` | Persistent immutable audit trail of admin logins and mutations | `id` (unique), `adminId`, `action`, `entityType`, `createdAt` |
| `aiusagelogs` | `AiUsageLogModel` | Gemini AI telemetry (`feature`, `status`, `statusCode`, `latencyMs`, `cached`) | `id` (unique), `feature`, `status`, `createdAt` |

---

## 2. Core Relationships

- **`degrees` -> `semesterconfigs` & `subjects`:** Linked by `degreeId` (`btech`, `bca`, `law`, `multimedia`).
- **`degrees.specializations` -> `subjects` & `platformusers`:** Linked via `specializationId` (`all` or specialization `id` such as `aiml`, `core`).
- **`subjects` -> `pdfnotes`, `notes`, `pyqs`, `resources`, `quizzes`:** Linked via `subjectId`. Admin subject deletion checks references across `PdfNoteModel`, `PyqModel`, `ResourceModel`, and `NoteModel` and returns `HTTP 409` if linked content exists.
- **`platformusers` -> Student Records (`userId`):** `todos`, `quizresults`, `studyplans`, `focussessions`, `roadmapprogresses`, `codesubmissions`, `internshipbookmarks`, `userapplications` all isolate queries by `userId`.
- **`studyplans` -> `todos`:** When syncing study plan items to To-Dos, `TodoModel` stores `sourcePlanId` and `sourcePlanTaskKey`; the partial unique index `{ userId: 1, sourcePlanTaskKey: 1 }` guarantees idempotent sync without duplicate tasks.
- **`problems` -> `codesubmissions`:** Linked via `problemId`; hidden test cases (`testCases[i].isHidden === true`) are stripped before API responses to `/api/coding/problems*`.

---

## 3. Normalization & Security Transforms

- **Password Redaction (`PlatformUserSchema`):** `toJSON` transform deletes `password`, `_id`, and `__v` and normalizes `id`. Server handlers also call `sanitizePlatformUser()` explicitly.
- **NoSQL Injection Prevention:** `server.ts` enforces HTTP boundary sanitization (`stripNoSqlOperators`) stripping `$*` and `.` keys on request payloads before Mongoose queries execute.
- **Startup Integrity Guards (`seedMongoDatabase` in `server.ts`):**
  - Verifies zero plaintext passwords exist in `platformusers` (upgrades any unhashed records to 12-round bcrypt non-destructively).
  - Backfills legacy `semesterconfigs` documents with null `semesterId` safely so unique index constraints are respected.

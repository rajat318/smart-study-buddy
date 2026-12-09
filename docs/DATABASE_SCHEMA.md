# Database Schema Documentation — Smart Study Buddy

All persistent data is managed with **Mongoose 9** (`src/models/schemas.ts`) backed by **MongoDB Atlas** across **41 live MongoDB collections** (standard collections + 3 MongoDB GridFS `*.files` / `*.chunks` binary buckets). Every user-owned collection enforces query and mutation isolation via `userId` (`req.user.id`).

---

## 1. Standard Collections Inventory

| Collection | Model | Purpose | Key Indexes |
|---|---|---|---|
| `platformusers` | `PlatformUserModel` | Student & Admin accounts (`bcryptjs` 12-round hashes, suspension status) | `id` (unique), `email` (unique), `status` |
| `degrees` | `DegreeModel` | Supported degree programs (`btech`, `bca`, `law`, `multimedia`) & specializations | `id`, `degreeId` |
| `semesterconfigs` | `SemesterConfigModel` | Semester configs (`recordType: 'semester'`) & PYQ moderation setting (`setting-pyq-moderation`) | `id`, `semesterId` (sparse), `degreeId` |
| `subjects` | `SubjectModel` | Syllabus units, credits, topics, and track mappings | `{ degreeId, semester, code }` |
| `notes` | `NoteModel` | Rich markdown academic notes | `{ degreeId, semester, createdAt }` |
| `pdfnotes` | `PdfNoteModel` | Uploaded PDF notes metadata (`fileUrl`, `fileSize`, `module`, `likedByUserIds`) | `{ degree, semester, uploadedAt }` |
| `pyqs` | `PyqModel` | Published PYQs (`examYear`, `examType`, `sourceType`, `universityName`, `fileHash`) | `{ degreeId, semester, examYear }`, `fileHash` |
| `pyqcontributions` | `PyqContributionModel` | Quarantined student PYQ submissions, AI findings & moderation audit trail | `{ contributorId, submittedAt }`, `{ status, submittedAt }`, `fileHash` |
| `pyqreports` | `PyqReportModel` | Student issue reports on published PYQs & resolution status | `id`, `pyqId`, `reporterId`, `status` |
| `resources` | `ResourceModel` | Verified external learning links, docs, books & YouTube embeds | `{ degreeId, semester }` |
| `quizzes` | `QuizModel` | Curated & AI-generated MCQ sets | `id`, `subjectId`, `degreeId` |
| `quizresults` | `QuizResultModel` | Student quiz score history & `attemptId` deduplication | `id`, `userId`, `quizId` |
| `todos` | `TodoModel` | Student study tasks (`priority`, `category`, `dueDate`, `sourcePlanTaskKey`) | `{ userId, completed, dueDate }`, partial unique `{ userId, sourcePlanTaskKey }` |
| `studyplans` | `StudyPlanModel` | Saved 4-week study timetables & completed task tracking | `id`, `userId` |
| `focussessions` | `FocusSessionModel` | Pomodoro sessions with duplicate-preventing `sessionKey` | `{ userId, sessionKey }` (unique) |
| `roadmaps` | `CareerRoadmapModel` | Career path roadmaps, key skills, stages, and milestones | `id`, `degreeId` |
| `roadmapprogresses` | `RoadmapProgressModel` | Student milestone completion per career roadmap | `{ userId, roadmapId }` (unique) |
| `problems` | `ProblemModel` | Coding Arena problems, multi-language templates, sample & hidden test cases | `id`, `slug` (unique), `difficulty`, `category` |
| `codesubmissions` | `CodeSubmissionModel` | Authenticated student code submissions, verdicts, runtime, memory | `id`, `userId`, `problemId` |
| `supporttickets` | `SupportTicketModel` | Private human support tickets (`ticketNumber`: `TKT-...`, status, priority, module) | `{ userId, createdAt }`, `{ status, category, priority, createdAt }` |
| `supportmessages` | `SupportMessageModel` | Ordered conversation replies (`student` & `admin`) + optional private screenshot ref | `{ ticketId, createdAt }` |
| `studentfeedbacks` | `StudentFeedbackModel` | Upserted single `overall_review` per student + `module_feedback` & `feature_request` history | `{ userId, feedbackType, createdAt }` |
| `studentnotifications` | `StudentNotificationModel` | In-app notifications for admin replies, ticket status changes & resolutions | `{ userId, isRead, createdAt }` |
| `adminauditlogs` | `AdminAuditLogModel` | Persistent audit trail of admin logins and mutations | `id`, `adminId`, `action`, `createdAt` |
| `aiusagelogs` | `AiUsageLogModel` | Non-blocking Gemini telemetry (`feature`, `status`, `statusCode`, `latencyMs`, `cached`) | `id`, `feature`, `status`, `createdAt` |
| `internshipopportunities`, `internshipbookmarks`, `userapplications`, `catalog*`, `managedsubjects`, `announcements`, `adminusers`, `users` | Legacy / Retained Catalog | Non-destructively preserved existing collections (`0` destructive migrations performed) | Preserved existing indexes |

---

## 2. MongoDB GridFS Binary Buckets (6 Collections: `*.files` + `*.chunks`)

- **`academic_pdfs.files` / `academic_pdfs.chunks`:** Stores published faculty PDF notes and approved PYQs permanently (`48/48` synced in Phase 17 audit).
- **`quarantine_pdfs.files` / `quarantine_pdfs.chunks`:** Stores private unverified student PYQ PDFs prior to moderation/publication.
- **`support_attachments.files` / `support_attachments.chunks`:** Stores validated private PNG/JPEG/WebP screenshots attached to support tickets or feedback, keyed by owner `userId`.

---

## 3. Core Relationships & Integrity Guards

- **Academic Links (`degrees` -> `subjects`, `semesterconfigs`, `notes`, `pdfnotes`, `pyqs`, `resources`):** Admin deletion of a `Subject` checks `PdfNoteModel`, `PyqModel`, `ResourceModel`, and `NoteModel` and returns `HTTP 409` if linked resources remain.
- **Unique Deduplication Constraints:**
  - `FocusSessionSchema`: compound unique index `{ userId: 1, sessionKey: 1 }`.
  - `TodoSchema`: partial unique index `{ userId: 1, sourcePlanTaskKey: 1 }` prevents duplicate Study Plan -> To-Do sync entries.
  - `StudentFeedbackModel`: `POST /api/feedback` upserts `{ userId, feedbackType: 'overall_review' }` so updating a star rating never inflates review counts.
- **Sensitive Field Redaction:** `PlatformUserSchema` strips `password`, `_id`, and `__v` on `toJSON`, paired with `stripNoSqlOperators` on incoming HTTP payloads.

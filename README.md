# Smart Study Buddy

A multi-degree academic preparation, study productivity, and AI-assisted learning platform built with React, TypeScript, Express, MongoDB, and the Google Gemini API. Supports **B.Tech**, **BCA Honours**, **Law (BA/BBA LLB)**, and **Multimedia & Design** curricula across all semesters.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Monaco Editor, Lucide Icons, Motion
- **Backend:** Node.js, Express 4, Multer (PDF uploads), JWT (`jsonwebtoken`), password hashing (`bcryptjs`)
- **Database:** MongoDB with Mongoose 9
- **AI Integration:** Google GenAI SDK (`@google/genai`) with centralized retry, rate-limiting, caching, and prompt-injection guards

---

## Implemented Features

### Authentication & Role-Based Access Control
- Persistent student and admin accounts in MongoDB (`platformusers`) using `bcryptjs` password hashing.
- JWT authentication (`JWT_SECRET` required via environment variable), route guards, and profile synchronization (`degreeId`, `specializationId`, `semester`).
- Separate Admin Faculty Desk protected by strict admin role verification (`403` rejection for non-admin users).

### Academic Curriculum, Notes, PYQs & Learning Resources
- **Dynamic Multi-Degree Curriculum:** Semester-by-semester subject catalog synchronized with MongoDB (`degrees`, `subjects`) with live notes and PYQ counts.
- **PDF Notes Repository:** Admin PDF uploads (with MIME/extension and `%PDF-` magic-header validation) + student search, filtering by semester/subject/module/format, embedded PDF preview modal, and direct download.
- **Previous Year Question Papers (PYQs):** Dedicated `pyqs` archive filterable by degree, semester, subject, examination year, and examination type (`End-Sem`, `Mid-Sem`, `Supplementary`, `Internal`, `Practical`), clearly separated from AI practice papers.
- **Learning Resources:** YouTube videos/playlists, PDF notes, documentation, and reference books organized by curriculum with URL validation.

### Gemini AI Features (`src/services/geminiService.ts`)
- **AI Academic Tutor:** Multi-turn chat tutor retaining user and assistant conversation history with degree, specialization, semester, and syllabus context.
- **AI Notes Summarizer & Flashcards:** Summarizes both pasted notes and uploaded/stored PDFs (up to 20 MB) into executive summaries, concepts/definitions, formulas/syntax rules, revision takeaways, and flashcards.
- **AI Quiz Generator & Practice Question Papers:** Curriculum-aligned MCQ quizzes (scored and saved to MongoDB `quizresults`) plus simulated practice papers with marking guidance, print, and download.
- **AI Study Planner & Career Guidance:** 4-week study/revision/practice schedules saved to MongoDB (`studyplans`), skill-gap analysis, ATS cover letter/outreach drafting, and Socratic coding help inside the **Coding & Practice Arena**.

### Productivity & Career Tracking
- **Pomodoro Focus Timer:** Wall-clock synchronized countdown preserving state across tab switches and page refreshes, configurable intervals, optional browser/audio alerts, and duplicate-safe MongoDB focus session logging (`focussessions`).
- **Study To-Do Tracker & Study Planner:** User-isolated MongoDB task CRUD (`todos`) with categories, priorities, due dates, overdue/upcoming filters, plus persistent AI Study Plans (`studyplans`) with weekly topic completion and duplicate-safe To-Do synchronization.
- **Student Progress & Genuine Study Streak:** Consolidated MongoDB analytics (`/api/progress/overview`) and timezone-aware consecutive-day streak computation built strictly from recorded study activity.
- **Career Roadmaps & Internships:** Career Roadmap progress (`roadmapprogresses`), Coding Problem submission history (`codesubmissions`), Internship bookmarks (`internshipbookmarks`), and Kanban applications (`userapplications`).

### Admin Portal & Governance (`/admin`)
- **Real-Time Analytics Overview:** Live MongoDB counts across students (active/suspended), degrees, specializations, subjects, PDF notes, PYQs, resources, coding problems, internships, career roadmaps, and AI telemetry.
- **Academic & Content Management:** Centralized CRUD with search/filter, duplicate prevention (`409`), and linked-content deletion guards (`409`) across degrees, specializations, semesters (`semesterconfigs`), subjects, career roadmaps (`roadmaps`), coding problems (`problems`), and internships (`internshipopportunities`).
- **Student Directory & Governance:** Paginated student search/filtering, one-click Activate/Suspend status enforcement (blocking suspended login & API calls with `403`), persistent Admin Audit Logs (`adminauditlogs`), and AI Operational Monitoring (`aiusagelogs`).

---

## Local Installation

### Prerequisites
- Node.js 20+ (tested on Node v22)
- MongoDB instance (local or MongoDB Atlas)
- Google Gemini API key

### Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/rajat318/smart-study-buddy.git
   cd smart-study-buddy
   npm install
   ```

2. Create a `.env.local` file in the project root (based on `.env.example`) and configure the required environment variables (see below). Never commit `.env` or `.env.local`.

3. Run in development mode (Express + Vite middleware on port 3000):
   ```bash
   npm run dev
   ```

4. Build and start in production mode:
   ```bash
   npm run lint
   npm run build
   npm start
   ```

---

## Environment Variables

Configure these variables in `.env.local` (never commit secret values):

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Server-side Google Gemini API key |
| `GEMINI_MODEL` | Primary Gemini Flash model ID (e.g., `gemini-3.5-flash-lite`) |
| `GEMINI_FALLBACK_MODEL` | Fallback Gemini Flash model ID used on transient overload errors |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Cryptographically random secret used to sign and verify JWT tokens |
| `PISTON_API_URL` | Piston execution API base URL (optional; defaults to `https://emkc.org/api/v2/piston`) |
| `PISTON_API_KEY` | Optional authorization token for whitelisted or self-hosted Piston execution endpoints |
| `ALLOWED_ORIGINS` | Comma-separated allowed CORS origins for deployed frontends (same-host allowed automatically) |
| `APP_URL` | Application base URL (optional) |
| `PORT` | Server HTTP port (defaults to `3000`) |

---

## Development Status

- **Phase 4 (Auth & Security):** Completed — bcryptjs password hashing, JWT RBAC, dynamic academic profile initialization.
- **Phase 5 (MongoDB Persistence):** Completed — unified canonical Mongoose collections with user ownership isolation.
- **Phase 6 (Notes, PYQs & Learning Resources):** Completed — Admin PDF/PYQ uploads, student viewers/filters, resource validation.
- **Phase 7 (Gemini AI Integration & Optimization):** Implemented — centralized rate-limiting, timeouts, retry/backoff, prompt-injection boundary guards, structured validation, and PDF summarization. TypeScript checks (`npm run lint`) and production bundling (`npm run build`) pass.
- **Phase 8 (Admin Panel & Centralized Management):** Completed — live MongoDB analytics dashboard, academic/roadmap/content CRUD with duplicate & linked-deletion guards, student suspend/activate enforcement, persistent audit logs, AI operational monitoring, and live student dashboard synchronization.
- **Phase 9 (Coding Arena & Internship Hub Improvements):** Completed — hidden test case protection, coding progress dashboard & submission history, Piston execution validation/isolation with graceful `503` service notice, internship work-mode/paid/bookmark filters, 5-stage Kanban tracker (`Saved`, `Applied`, `Interview`, `Selected`, `Rejected`), sample vs verified labeling, Career Roadmap integration across all degrees, and Admin test-case & internship management.
- **Phase 10 (Student Productivity Tools & Progress Tracking):** Completed — wall-clock Pomodoro persistence & deduplicated `focussessions`, To-Do editing & overdue/upcoming filters, Study Plan progress tracking & duplicate-safe To-Do sync, and consolidated MongoDB Progress & Genuine Streak overview.
- **Phase 11 (Final Audit, Performance & Readiness):** Completed — strict CORS/security headers, HTTP-boundary NoSQL operator stripping, auth rate limiting, safe `npm audit fix`, bundle splitting/lazy loading (`~285 kB` main chunk), Chromium CDP responsive checks, full regression pass, and [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md).

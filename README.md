# Smart Study Buddy

**Smart Study Buddy** is a full-stack multi-degree academic preparation, study productivity, and AI-assisted learning web application built for undergraduate university students and faculty administrators. It supports **B.Tech (CSE / AI & ML / Core)**, **BCA Honours**, **Law (BA/BBA LLB)**, and **Multimedia & Design** curricula across all semesters.

---

## Problem Statement

Undergraduate students across technical and non-technical disciplines typically rely on scattered folders of PDFs, unverified third-party notes, generic study timers, disconnected internship boards, and unguided AI chatbots that lack degree, specialization, or semester context. Faculty and administrators also lack a lightweight centralized workflow to manage multi-degree syllabi, upload validated PDF notes and Previous Year Question Papers (PYQs), track AI service telemetry, and govern student accounts cleanly.

---

## Proposed Solution

Smart Study Buddy unifies multi-degree curriculum navigation, faculty-curated PDF/PYQ repositories, context-aware Google Gemini AI study tools, persistent study productivity tools, coding practice, and internship tracking into a single React + Express + MongoDB platform with strict role-based access control (`student` and `admin`) and environment-driven deployment configuration.

---

## Main Features

### Student Experience (`/dashboard`)
- **Multi-Degree Curriculum Explorer:** Dynamic degree, specialization, and semester selection synchronized with MongoDB (`degrees`, `subjects`, `semesterconfigs`) with live counts of attached notes and PYQs.
- **PDF Notes Hub & Embedded Viewer:** Search and filter faculty-uploaded PDFs and markdown notes by degree, specialization, semester, subject, module, and format; preview PDFs inline and download directly.
- **Previous Year Questions (PYQ) Archive & Community Contributions:** Filterable by degree, semester, subject, exam year, and exam type (`End-Sem`, `Mid-Sem`, `Supplementary`, `Internal`, `Practical`), separated clearly from simulated AI practice papers. Authenticated students can contribute past question papers through an AI-screened, quarantine-first pipeline featuring PDF structural inspection, SHA-256 duplicate checks, prompt-injection/privacy guards, source provenance labels (`Faculty Uploaded`, `Community Contributed · AI Screened`, `Admin Reviewed`), report triage, and a personal `My Contributions` status tracker.
- **Verified Learning Resources:** Curated videos, YouTube playlists (with embedded derivation), documentation, and reference books organized by subject.
- **Context-Aware Gemini AI Study Suite:**
  - **AI Academic Tutor:** Multi-turn chat retaining user and assistant history with degree, specialization, semester, and syllabus context.
  - **AI Notes Summarizer:** Generates structured summaries, formulas/syntax highlights, revision takeaways, and flashcards from pasted notes or uploaded/stored PDFs (up to 20 MB).
  - **AI Quiz Generator:** Interactive MCQs persisted in MongoDB with server-side scoring (`quizresults`).
  - **AI Practice Question Paper Generator:** Exam-pattern practice papers with marking schemes, print, and download.
  - **AI Study Planner:** Personalized 4-week study plans saved in MongoDB (`studyplans`) with weekly topic completion and duplicate-safe To-Do synchronization.
  - **AI Career Guidance & Outreach Studio:** Skill-gap analysis, ATS cover letter, and outreach email drafting (`POST /api/career/guidance`, `POST /api/ai/generate-cover-letter`).
- **Productivity & Progress Tracking:**
  - **Focus Pomodoro Timer:** Wall-clock synchronized timer surviving tab switches and reloads, configurable intervals, optional browser notifications and Web Audio chimes, and deduplicated MongoDB session logging (`focussessions`).
  - **To-Do Tracker:** User-isolated task management (`todos`) with priorities, categories, due dates, and pending/completed/overdue/upcoming filters.
  - **Progress & Streak Dashboard:** Consolidated analytics (`/api/progress/overview`) calculating active/longest study streaks strictly from persisted study activity.
- **Coding & Practice Arena + Career Roadmaps + Internship Hub:**
  - **Coding Arena:** Monaco Editor, C/C++/Java/Python/JavaScript starter templates, hidden test-case protection, submission history (`codesubmissions`), AI Socratic mentor (`Explain` / `Hint` / `Optimize`), and isolated Piston sandbox integration (`503` service notice when external execution is unauthorized/unavailable).
  - **Career Roadmaps & Internship Hub:** Degree-specific milestone tracking (`roadmapprogresses`), sample vs verified badges, bookmarks (`internshipbookmarks`), and a 5-stage Kanban application tracker (`Saved`, `Applied`, `Interview`, `Selected`, `Rejected`).

### Admin Portal (`/admin/login`, `/admin/dashboard`)
- **Live Analytics Overview:** Real MongoDB totals across students (active/suspended), degrees, specializations, subjects, PDF notes, PYQs, resources, coding problems, internships, roadmaps, and AI telemetry.
- **Academic & Content Management:** Full CRUD with duplicate prevention (`409`) and linked-content deletion guards (`409`), PDF upload validation (`.pdf` MIME/extension, `%PDF-` magic bytes, and structural `pdf-lib` validation up to 50 MB), plus a Community PYQ Moderation Queue (auto-publish toggle, private quarantine preview, metadata edits, approve/reject/unpublish, report resolution, and PYQ audit logs).
- **Student Governance & Telemetry:** Paginated student directory with suspend/activate enforcement (`403` block on suspended accounts), persistent `adminauditlogs`, and `aiusagelogs` operational metrics.

---

## Technology Stack

- **Frontend:** React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, React Router v7, `@monaco-editor/react`, Lucide React, Motion
- **Backend:** Node.js 20+ (tested on Node v22), Express 4.22, Multer 2.2 (PDF uploads), `jsonwebtoken` 9, `bcryptjs` 3
- **Database:** MongoDB (Atlas or local v6+) with Mongoose 9
- **AI SDK:** `@google/genai` (server-side only) with rate limiting, retries/fallback model handling, TTL caching, and prompt-injection delimiters
- **Code Execution Integration:** External Piston v2 REST adapter (`emkc.org` or self-hosted Piston container; never executes untrusted student code on the Express server)

---

## System Architecture Summary

```text
Browser (React 19 + Vite SPA, Lazy Chunks)
   │  HTTPS / JSON + Bearer JWT
   ▼
Express Server (server.ts)
   ├── Static Frontend (dist/) & Uploaded PDFs (/uploads)
   ├── Health & Readiness (/api/health, /healthz)
   ├── Auth, RBAC, Validation & Rate Limiters
   ├── Gemini AI Service (src/services/geminiService.ts) ──► Google Gemini API
   ├── Piston Execution Adapter (/api/code/*) ───────────────► External/Self-Hosted Piston
   └── Mongoose ODM (src/models/schemas.ts) ─────────────────► MongoDB (24 Collections)
```

For full architectural details, see [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## Local Installation & Setup

### Prerequisites
- Node.js 20+ (recommended Node 22 LTS)
- npm 10+
- MongoDB connection string (MongoDB Atlas M0 free tier or local MongoDB 6+)
- Google Gemini API key (optional for non-AI modules; required for AI features)

### Setup Steps
1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/rajat318/smart-study-buddy.git
   cd smart-study-buddy
   npm install
   ```
2. Create `.env.local` from `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
3. Set required environment variables in `.env.local` (`MONGODB_URI`, `JWT_SECRET`, and optionally `GEMINI_API_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).
4. (Optional) Seed sample catalog data cleanly using the standalone idempotent script:
   ```bash
   npm run seed
   ```

---

## Environment Variables

Configure these keys in `.env.local` (development) or your hosting provider's secret settings (production). **Never commit real credentials.**

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes (prod) | MongoDB / Atlas connection string |
| `JWT_SECRET` | Yes | Random secret (`>= 32` bytes) for signing and verifying JWTs |
| `PORT` | No | HTTP port injected by hosting provider (default: `3000`) |
| `NODE_ENV` | Recommended | Set to `production` when running built `dist/` artifacts |
| `TRUST_PROXY` | Recommended (prod) | Set to `true` behind HTTPS load balancers (Render/Railway/Nginx) |
| `APP_URL` | Optional | Public HTTPS URL of the app (included in CORS allowlist) |
| `ALLOWED_ORIGINS` | Optional | Comma-separated additional allowed browser origins |
| `UPLOADS_DIR` | Optional | Directory for PDF/PYQ storage (default: `./uploads`; mount persistent volume path in prod) |
| `ADMIN_EMAIL` | Prod initial setup | Email used to bootstrap initial production admin if none exists in DB |
| `ADMIN_NAME` | Optional | Display name for bootstrapped admin account |
| `ADMIN_PASSWORD` | Prod initial setup | Strong initial admin password (`>= 12` chars; never a default password) |
| `GEMINI_API_KEY` | For AI features | Server-side Google Gemini API key |
| `GEMINI_MODEL` | Optional | Primary Gemini Flash model ID (default: `gemini-3.5-flash-lite`) |
| `GEMINI_FALLBACK_MODEL` | Optional | Fallback Gemini Flash model ID (default: `gemini-3.6-flash`) |
| `GEMINI_TIMEOUT_MS` | Optional | Gemini request timeout in ms (minimum `3000`, default `25000`) |
| `GEMINI_MAX_RETRIES` | Optional | Retry attempts on transient Gemini failures (`0–4`, default `2`) |
| `PISTON_API_URL` | Optional | Piston v2 base URL (default: `https://emkc.org/api/v2/piston`) |
| `PISTON_API_KEY` | Optional | Authorization bearer token for whitelisted/private Piston API |
| `PISTON_TIMEOUT_MS` | Optional | Remote code execution timeout in ms (default `10000`) |

---

## Development, Build & Production Commands

```bash
# Start full-stack development server (Express + Vite HMR on port 3000)
npm run dev

# Type-check all TypeScript sources
npm run lint

# Build production frontend bundle (dist/) and bundled server (dist/server.cjs)
npm run build

# Start production server (set NODE_ENV=production on Windows or Unix)
npm start

# Clean build artifacts
npm run clean
```

For platform-specific hosting instructions (Render, Railway, Docker, MongoDB Atlas, persistent disk configuration), see [DEPLOYMENT.md](./DEPLOYMENT.md).

---

## Known Limitations

1. **Coding Arena Live Code Execution:** Public `emkc.org/api/v2/piston/execute` requires whitelist authorization (`HTTP 401` since Feb 2026). Without configuring an authorized `PISTON_API_KEY` or self-hosted Linux Piston container via `PISTON_API_URL`, Coding Arena execution calls return `503` and display an explicit unavailable notice (no code runs locally on Express, and no outputs are fabricated).
2. **Ephemeral Hosting Disks & Uploaded PDFs:** Uploaded PDF notes and PYQs are written to `UPLOADS_DIR` (`./uploads` by default). On free/ephemeral PaaS containers without an attached persistent volume, locally uploaded files do not survive container redeploys unless mounted via `UPLOADS_DIR` or stored in external object storage.
3. **Monaco Bundled Copy of DOMPurify:** Production `npm audit --omit=dev` reports **0 vulnerabilities** after updating `express@^4.22.3` and overriding `dompurify` (`^3.5.1`). Note that `monaco-editor@0.58.0` also ships an internal copy in `esm/vs/base/browser/dompurify/dompurify.js`; Monaco is used strictly as a code editor and does not expose untrusted HTML `SAFE_FOR_TEMPLATES` reparsing.

---

## Project Documentation Index

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design, request lifecycle, security controls, AI & storage flows
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) — Complete REST endpoint catalog, auth headers, and status codes
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) — MongoDB collections, Mongoose schemas, unique indexes, and relationships
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Hosting evaluation, Atlas setup, persistent storage strategy, and Docker/Render guides
- [TESTING.md](./TESTING.md) — Automated verification suites, browser CDP checks, and interactive checklists
- [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md) — Deployment readiness verdict, audit summary, and remaining blockers

---

## Project Status

**Phases 1–12 Completed** — Production-hardened, type-checked, built, documented, and verified (`CONDITIONAL / STAGING-READY`: application and MongoDB workflows are deployment-ready; Coding Arena live code grading requires an external/self-hosted Piston endpoint, and persistent PDF uploads require a persistent disk volume or object storage if deploying beyond bundled sample PDFs).

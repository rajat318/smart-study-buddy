# Smart Study Buddy

**Smart Study Buddy** is a full-stack, multi-degree academic preparation, coding practice, study productivity, and AI-assisted learning web application built for undergraduate university students (**B.Tech CSE/AI&ML/Core**, **BCA Honours**, **Law BA/BBA LLB**, and **Multimedia & Design**) and faculty administrators.

---

## Problem Statement

Undergraduate students across technical and non-technical degree programs often juggle fragmented PDF folders, unverified notes, disconnected to-do timers, unguided AI chat prompts that ignore syllabus context, and unclear internship preparation advice. Meanwhile, faculty administrators need a single governed portal to maintain curricula, validate academic PDFs and Previous Year Question Papers (PYQs), monitor AI latency/errors, handle student support tickets, and review authentic student feedback.

---

## Proposed Solution

Smart Study Buddy brings together degree/specialization-scoped curriculum browsing, permanent MongoDB GridFS PDF & attachment storage, Gemini-assisted academic and coding tools (using official server-side `@google/genai` SDK calls), isolated multi-language coding execution via Judge0 CE, study productivity tools backed by real MongoDB analytics, and a private human Help, Support & Feedback Center under strict JWT role-based access control (`student` and `admin`).

---

## Key Features

### Student Panel (`/login`, `/dashboard`)
- **Multi-Degree Curriculum Explorer:** Dynamic B.Tech, BCA, Law, and Multimedia curricula with specialization and semester filters synced from MongoDB (`degrees`, `subjects`, `semesterconfigs`) showing real attached note/PYQ counts.
- **Notes Hub & PDF Viewer:** Search/filter markdown and uploaded PDFs by degree, specialization, semester, and subject; stream multi-page PDFs inline (`Accept-Ranges: bytes`) and download directly.
- **Community-Contributed AI-Verified PYQ Archive:** Search published PYQs by degree, semester, subject, year, and exam type (`End-Sem`, `Mid-Sem`, `Supplementary`, `Internal`, `Practical`). Students can contribute papers (supporting manual subject entry and previous semesters) into a private quarantine pipeline with `pdf-lib` validation, SHA-256 duplicate checks, Gemini AI screening, privacy/prompt-injection guards, transparent source badges (`Faculty Uploaded`, `Community Contributed · AI Screened`, `Admin Reviewed`), and personal `My Contributions` status tracking.
- **Contextual Learning Resources:** Validated videos, documentation links, and books filtered by degree, specialization, semester, and subject with honest empty states.
- **Gemini AI Study Suite:**
  - **AI Academic Mentor & Tutor:** Supports **Academic**, **Practical**, and **Industry & Career** conversation modes with conversation history and honest fallback disclosures whenever live Google Search grounding is unavailable.
  - **Adaptive AI Quiz Engine:** Curriculum-aligned MCQs with server-side scoring persisted to MongoDB (`quizresults`) and final-only revision feedback.
  - **AI Notes Summarizer:** Generates structured revision summaries and flashcards from text (`noteText`) or valid PDFs (up to 20 MB).
  - **AI Practice Paper Generator:** Simulated practice exams kept strictly distinct from genuine university PYQs.
  - **AI Study Planner:** Personalized 4-week schedules saved in MongoDB (`studyplans`) with duplicate-safe sync into To-Do tasks.
- **Coding & Practice Arena:** Lazy-loaded Monaco Editor supporting `Python`, `JavaScript`, `C`, `C++`, and `Java`, hidden test-case protection (`hiddenTestCount`), submission history (`codesubmissions`), Socratic AI coding help, and isolated remote sandbox execution via Judge0 CE (`https://ce.judge0.com`).
- **Career Roadmaps & Internship Guidance:** Interactive milestone tracking persisted in MongoDB across all 4 degree categories, paired with degree playbooks, AI Career Guidance, and AI Cover Letter drafting (without external portal scraping or fabricated job listings).
- **Productivity & Genuine Streaks:** Wall-clock synchronized Focus Pomodoro timer surviving tab switches/reloads, To-Do Tracker with completion percentage and overdue filters, and consolidated Progress & Streak analytics computed strictly from recorded MongoDB activity.
- **Help, Support & Feedback Center + In-App Notifications:** Dedicated human support portal (separate from the AI Mentor) for `TKT-...` tickets with private PNG/JPEG/WebP screenshot attachments, interactive 1–5 star reviews (single upserted record per student to avoid score inflation), feature suggestions, FAQs, and a real-time Navbar `NotificationBell`.

### Admin Panel (`/admin`, `/admin/login`, `/admin/dashboard`)
- **Analytics & Audit Governance:** Genuine collection statistics, immutable `adminauditlogs`, AI API latency/status telemetry (`aiusagelogs`), and student directory management (suspend/activate enforcement).
- **Curriculum, Notes & Resource CRUD:** Duplicate checks (`409`), linked deletion protection (`409`), immediate public cache invalidation, and validated PDF uploads stored permanently in GridFS.
- **PYQ Moderation Console:** Auto-publish policy toggle, private quarantine document preview, metadata editing, approve/reject/unpublish actions, and reported-document triage.
- **Support & Feedback Management:** Filterable ticket queue (`category`, `status`, `priority`, `dateFrom`/`dateTo`), private screenshot preview, direct admin replies that trigger student in-app notifications, and real 1–5 star rating distribution analytics.

---

## Screenshots (Captured from Production Build UI)

![Landing Page](./docs/screenshots/01-landing-page.png)
![Student Dashboard & Curriculum](./docs/screenshots/02-student-dashboard-curriculum.png)
![Coding Arena](./docs/screenshots/03-coding-arena.png)
![Help & Feedback Center](./docs/screenshots/04-help-feedback-center.png)
![Admin Dashboard Overview](./docs/screenshots/05-admin-dashboard.png)

---

## Technology Stack

- **Frontend:** React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, React Router v7, `@monaco-editor/react`, `react-markdown`, `remark-gfm`, `highlight.js`, `lucide-react`
- **Backend:** Node.js 22 LTS, Express 4.22, `compression`, `cors`, `multer` 2.2, `pdf-lib`, `jsonwebtoken` 9, `bcryptjs` 3
- **Database & File Storage:** MongoDB Atlas + Mongoose 9 (`41` database collections + MongoDB GridFS buckets `academic_pdfs`, `quarantine_pdfs`, `support_attachments`)
- **AI Integration:** `@google/genai` server-side SDK (`gemini-3.5-flash-lite` primary, `gemini-3.5-flash` fallback)
- **Code Execution Sandbox:** External Judge0 CE HTTP adapter (`https://ce.judge0.com`) with optional Piston v2 compatibility (arbitrary code never executes on Express)

---

## System Architecture Summary

```text
Student / Admin Browser (React 19 + Vite SPA, Lazy Chunks, Dark/Light Theme)
   │  HTTPS JSON + Multipart + Bearer JWT
   ▼
Express Server (server.ts -> dist/server.cjs)
   ├── Production SPA (dist/) & Byte-Range GridFS PDF Streaming (/uploads/*.pdf)
   ├── Security Middleware (Headers, CORS Allowlist, NoSQL Operator Strip, Rate Limiters, RBAC)
   ├── Gemini AI Service (src/services/geminiService.ts) ──► Google Gemini API (Server-side only)
   ├── Code Sandbox Adapter (/api/code/*) ──────────────────► External Judge0 CE / Piston
   └── Mongoose 9 ODM (src/models/schemas.ts) + GridFS ─────► MongoDB Atlas (41 Collections)
```

See [Architecture Overview](./docs/ARCHITECTURE.md) and [Mermaid Diagrams](./docs/diagrams/ARCHITECTURE_DIAGRAMS.md) for detailed system flows.

---

## Deployment Links & Local Installation

- **GitHub Repository:** `https://github.com/rajat318/smart-study-buddy.git`
- **Live Deployed App (Render):** `https://smart-study-buddy-1-8v08.onrender.com`
  - **Student Portal:** `https://smart-study-buddy-1-8v08.onrender.com/login`
  - **Admin Portal:** `https://smart-study-buddy-1-8v08.onrender.com/admin/login`

### Local Setup

```bash
# 1. Clone repository & install dependencies
git clone https://github.com/rajat318/smart-study-buddy.git
cd smart-study-buddy
npm install

# 2. Configure environment variables
cp .env.example .env.local
# Fill in MONGODB_URI, JWT_SECRET (>=32 chars), and GEMINI_API_KEY

# 3. Run development server (Express + Vite HMR on port 3000)
npm run dev

# 4. Type-check, build production assets, and start production server
npm run lint
npm run build
npm start
```

---

## Environment Variable Configuration

All sensitive configuration is stored in server-side `.env.local` or host secret settings (never in client `VITE_*` variables):

| Variable | Required | Default / Purpose |
|---|---|---|
| `MONGODB_URI` | **Yes (Prod)** | MongoDB Atlas / MongoDB 6+ URI (also powers GridFS buckets) |
| `JWT_SECRET` | **Yes** | Cryptographic random key (`>=32` bytes; server fails closed if missing) |
| `NODE_ENV` | Recommended | `production` for compiled deployment (`dist/server.cjs`) |
| `PORT` | Auto (Cloud) | HTTP port (`3000` locally) |
| `TRUST_PROXY` | Recommended | `"true"` behind Render / HTTPS reverse proxies |
| `APP_URL` / `ALLOWED_ORIGINS` | Recommended | Deployed HTTPS origin(s) allowed by strict CORS policy |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Prod Init | Bootstraps initial admin when none exists (`>=12` char strong password) |
| `GEMINI_API_KEY` | For AI tools | Server-side Google AI Studio API key |
| `GEMINI_MODEL` | Optional | `gemini-3.5-flash-lite` |
| `GEMINI_FALLBACK_MODEL` | Optional | `gemini-3.5-flash` |
| `JUDGE0_API_URL` | Optional | `https://ce.judge0.com` (public free sandbox default) |
| `PISTON_API_URL` / `PISTON_API_KEY` | Optional | Alternative self-hosted or whitelisted Piston v2 endpoint |

---

## Security Implementation Overview

- `bcryptjs` password hashing (`12` rounds), fail-closed JWT enforcement (`7d`), and mid-session suspended student blocking (`403 ACCOUNT_SUSPENDED`).
- Strict `verifyAdminToken` RBAC + `recordAdminAudit` immutable logging on all admin mutations.
- Boundary NoSQL operator stripping (`stripNoSqlOperators`), AST-only Markdown XSS defense ([MarkdownRenderer.tsx](./src/components/MarkdownRenderer.tsx)), magic-byte PDF (`pdf-lib`) & raster PNG/JPEG/WebP image inspection, private GridFS quarantine/attachment streams, and hidden test-case stripping.
- Production dependency audit (`npm audit --omit=dev --audit-level=moderate`): **0 vulnerabilities**. See [Security Policy](./docs/SECURITY.md) for details.

---

## Known Limitations

1. **Google Search Grounding Quota Availability:** When Gemini's live web search tool hits API plan/quota limits, the AI Mentor falls back cleanly to ungrounded general model responses and explicitly discloses that live market data could not be retrieved.
2. **External Code Execution Limits:** Default execution relies on the free public Judge0 CE instance (`https://ce.judge0.com`), which is subject to upstream public rate quotas and network availability.
4. **Render Free Cold-Start Sleep & Quotas:** Free Render web services sleep after ~15 minutes of inactivity (~40–60s cold boot), and MongoDB Atlas M0 shares `512 MB` storage across database records and GridFS PDF/image files. Once awake, warm `/api/health` responses complete in `~280–300ms`.

---

## Future Scope

- Email/push notifications for support ticket updates using verified SMTP/Web Push delivery.
- Dedicated self-hosted Judge0/Piston worker container for unlimited classroom contest submissions.
- External S3 / Cloudflare R2 object storage adapter for deployments exceeding MongoDB Atlas M0's 512 MB storage limit.
- Interactive peer study rooms and multi-semester GPA analytics.

---

## Documentation

All project documentation is organized inside [`docs/`](./docs):

### Architecture & Engineering References
- [Architecture Overview](./docs/ARCHITECTURE.md) & [Mermaid Architecture Diagrams](./docs/diagrams/ARCHITECTURE_DIAGRAMS.md)
- [REST API Documentation](./docs/API_DOCUMENTATION.md)
- [Database Schema Documentation](./docs/DATABASE_SCHEMA.md)
- [Deployment & Hosting Guide](./docs/DEPLOYMENT.md)

### Security, Testing & Release Governance
- [Security Architecture & Controls](./docs/SECURITY.md)
- [Testing & Verification Guide](./docs/TESTING.md)
- [Production Readiness Report](./docs/PRODUCTION_READINESS.md)
- [Changelog](./docs/CHANGELOG.md) & [Contributing Guide](./docs/CONTRIBUTING.md)

### User Guides & Project Submission
- [Student User Guide](./docs/USER_GUIDE.md) & [Admin Portal Guide](./docs/ADMIN_GUIDE.md)
- [College Project Report](./docs/submission/PROJECT_REPORT.md), [Demo Script](./docs/submission/DEMO_SCRIPT.md), [50 Viva Questions](./docs/submission/VIVA_QUESTIONS.md), [Submission Checklist](./docs/submission/SUBMISSION_CHECKLIST.md), & [Portfolio Summary](./docs/submission/PORTFOLIO_DESCRIPTION.md)

---

## Contributors & Acknowledgements

- **Developer & Author:** **Rajat Banerjee** (`rajatbanerjee819@gmail.com`)
- **Acknowledgements:** Open-source maintainers of React, Vite, Express, Mongoose, Tailwind CSS, Monaco Editor, `react-markdown`, `pdf-lib`, and Judge0 CE, plus Google Gemini API (`@google/genai`).

# Changelog — Smart Study Buddy

All notable verified milestones for **Smart Study Buddy** are documented in chronological order based on repository history and runtime audits.

## [1.0.0] — 2026-12-09 (Stable Release)
### Verified Live Deployment
- Live Render service verified at `https://smart-study-buddy-1-8v08.onrender.com` (`MongoDB Atlas` connected, `Judge0 CE` sandbox active, `Gemini AI` configured, strict CORS/HSTS, GridFS range PDFs, Support & Notifications).

### Added
- Comprehensive [diagrams/ARCHITECTURE_DIAGRAMS.md](./diagrams/ARCHITECTURE_DIAGRAMS.md) with 9 Mermaid architecture, auth, DB, AI, PYQ, GridFS, support, and Render pipeline diagrams.
- Project submission package under [`docs/submission/`](./submission/PROJECT_REPORT.md) (`PROJECT_REPORT.md`, `DEMO_SCRIPT.md`, `VIVA_QUESTIONS.md`, `SUBMISSION_CHECKLIST.md`, `PORTFOLIO_DESCRIPTION.md`).
- Standalone operational guides: [SECURITY.md](./SECURITY.md), [CHANGELOG.md](./CHANGELOG.md), [CONTRIBUTING.md](./CONTRIBUTING.md), [USER_GUIDE.md](./USER_GUIDE.md), [ADMIN_GUIDE.md](./ADMIN_GUIDE.md).
- Genuine production-rendered UI screenshots captured in [`docs/screenshots/`](./screenshots/01-landing-page.png).

### Changed & Fixed (Phases 15–17)
- **Phase 17 Final Audit (`5b79923`, `91736cf`):**
  - Switched default Gemini fallback model from timing-out `gemini-3.6-flash` to verified `gemini-3.5-flash` (`gemini-3.5-flash-lite` primary) and added `12s` timeout protection to grounded Google Search chat turns.
  - Added `/admin` -> `/admin/login` route redirect in `src/main.tsx` and fixed `AdminLayout.tsx` logout navigation to `/admin/login`.
  - Re-verified isolated headless Chromium CDP UI (`360px`–`1920px`, `0` uncaught JS exceptions), live 5-language Judge0 CE code execution, `0` `npm audit --omit=dev` vulnerabilities, and zero secret exposure.
- **Help, Support & Feedback Center (`20b6d7f`–`9bae475`):**
  - Added student Help & Feedback Center (`HelpFeedbackHub.tsx`), unique `TKT-...` support tickets, follow-up/reopen workflows, upserted 1–5 star experience reviews without metric inflation, feature suggestions, private GridFS screenshot attachments (`support_attachments`), navbar `NotificationBell`, and `AdminSupportManager`.
- **Phase 16 Performance Optimization (`7ba744a`–`0aa2f33`):**
  - Added Vite vendor/route chunking, lazy-loaded Monaco/PDF/AI/Admin/Support components, response compression, public catalog caching with admin invalidation, MongoDB compound indexes, and AI deduplication/usage telemetry.
- **Phase 15 PYQ Contributions, Notes Mapping & Permanent GridFS Storage:**
  - Enabled manual subject/university entry on PYQ submissions, improved Gemini PYQ verification, repaired BCA Semester 5 & canonical subject mappings, and migrated Notes/PYQs/Quarantine PDFs to MongoDB GridFS.
- **Post-Deployment Fixes (Phases 13–14):**
  - Fixed adaptive AI quiz mid-quiz score leak, implemented `MarkdownRenderer` (`react-markdown` + `remark-gfm`), restored live isolated coding execution via Judge0 CE, repaired To-Do state sync, enriched Career Roadmaps across all 4 degrees, and added `academic` / `practical` / `industry` AI Mentor modes.
- **Earlier Foundation (Phases 1–12):**
  - Multi-degree B.Tech, BCA, Law & Multimedia catalog, Student & Admin JWT/RBAC portals, PDF Notes & PYQ Hubs, Pomodoro wall-clock persistence & streak calculation, Career Guidance simplification, and Render/Docker deployment hardening.

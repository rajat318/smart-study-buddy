# Admin & Faculty Portal Guide — Smart Study Buddy

The **Admin Portal** enables authorized faculty and platform administrators to govern curricula, notes, community PYQ moderation, support tickets, student accounts, and system telemetry.

## 1. Accessing the Admin Portal
- Navigate to `/admin` (automatically redirects to `/admin/login`) or `/admin/login`.
- Sign in using your authorized admin credentials (`ADMIN_EMAIL` / `ADMIN_PASSWORD` configured during production setup; no hardcoded default credentials exist in production).
- Clicking **Logout** in the admin sidebar clears the session and returns to `/admin/login`.

## 2. Admin Navigation Modules (`/admin/dashboard`)
1. **Dashboard Overview:** Inspect genuine MongoDB counts for students, degrees, subjects, PDFs, PYQs, coding problems, roadmaps, and AI usage metrics.
2. **AI Monitoring:** Review real-time `aiusagelogs` (success counts, error codes, rate-limited events, cache hits, average latency).
3. **Audit Logs:** Read persistent immutable logs (`adminauditlogs`) tracking admin logins, content edits, student status changes, and support actions.
4. **Degrees & Roadmaps / Subjects & Modules:**
   - Manage degree programs, semester configs, subjects, and career roadmaps.
   - Duplicate records return `HTTP 409`; deleting subjects with linked notes/PYQs/resources is safely blocked (`HTTP 409`).
   - All mutations automatically invalidate public catalog caches so changes appear immediately for students.
5. **PDF Notes & Resources:** Upload validated `.pdf` files (`pdf-lib` inspected, persisted permanently in GridFS `academic_pdfs`), update metadata, or delete entries safely.
6. **PYQ Papers (Moderation & Faculty Uploads):**
   - Inspect **Pending / AI Screened Contributions** submitted by students.
   - Toggle **Auto-Publish** on/off according to institution policy.
   - Preview private quarantined PDFs, correct metadata (`subjectName`, `subjectCode`, `examYear`, `examType`), **Approve & Publish**, **Reject with Reason**, **Unpublish**, or resolve **Reported Documents**.
7. **Coding Problems:** Create, edit, and manage coding problems, language starter templates, sample test cases, and private hidden test cases (`isHidden: true` never leaks to students).
8. **Student Directory:** Filter/search students, inspect profile details, **Suspend** abusive accounts (blocks protected APIs with `HTTP 403 ACCOUNT_SUSPENDED`), or **Activate** accounts.
9. **Support & Feedback (`AdminSupportManager`):**
   - Search and filter tickets by category, status, priority (`Low`, `Medium`, `High`, `Urgent`), and date range (`dateFrom`/`dateTo`).
   - Inspect private GridFS student screenshots, post replies (automatically creating student `NotificationBell` alerts), update ticket status/priority, or resolve tickets.
   - Switch to **Ratings & Feedback** to inspect genuine 1–5 star rating distribution, top reported modules, and triage feature suggestions (`New`, `Reviewed`, `Planned`, `Completed`).

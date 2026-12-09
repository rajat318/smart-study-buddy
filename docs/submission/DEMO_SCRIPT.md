# 5–7 Minute Project Demonstration Script — Smart Study Buddy

**Presenter:** Rajat Banerjee  
**Recommended Flow:** Start with the live local production server (`npm start` after `npm run build`) or deployed HTTPS domain, paired with one student browser tab and one incognito/secondary admin browser tab.

---

### Minute 0:00 – 0:45 | Problem Introduction & Landing Page (`/`)
- **Action:** Show `/` in both Light Mode and Dark Mode across desktop and mobile viewport (`360px`).
- **Talking Points:**
  - Explain the core problem: university students across **B.Tech**, **BCA**, **Law**, and **Multimedia** waste time switching between fragmented Google Drive PDFs, generic AI chatbots that ignore syllabus context, unverified PYQs, and disconnected productivity apps.
  - Highlight the unified tech stack: React 19 + TypeScript + Vite 6 + Express 4 + MongoDB Atlas (with GridFS) + server-side `@google/genai` + isolated Judge0 CE sandbox.

### Minute 0:45 – 2:00 | Student Onboarding, Curriculum & Permanent PDFs (`/login`, `/dashboard`)
- **Action:** Register or log in as a student (`B.Tech CSE` / `BCA`), open **Curriculum**, and click a subject card.
- **Talking Points:**
  - Show dynamic semester switching in the Navbar without overriding the enrolled semester.
  - Open **Notes & PDF Hub** -> preview a genuine multi-page PDF inline inside `PdfViewerModal` (delivered via MongoDB GridFS byte-range streaming so files survive container restarts).

### Minute 2:00 – 3:15 | Community PYQ Archive & AI Tools
- **Action:** Open **Previous Year Papers** -> click **Contribute Question Paper** -> highlight manual subject entry and quarantine notice -> switch to **AI Academic Mentor & Tutor**.
- **Talking Points:**
  - Explain the 2-layer PYQ security pipeline: deterministic validation (`pdf-lib`, SHA-256 duplicate check) + private GridFS `quarantine_pdfs` + Gemini metadata/privacy screening with prompt-injection delimiters (`<untrusted_academic_content>`).
  - Run one quick prompt in **Practical Mode** inside the AI Mentor showing `MarkdownRenderer` (`react-markdown` + `highlight.js` code block with copy button) and honest disclosure when live web grounding isn't active on free quota.

### Minute 3:15 – 4:30 | Coding Arena & Productivity (`CodingArena`, `TodoTracker`, `PomodoroTimer`)
- **Action:** Open **Coding & Practice Arena**, select `Python` / `C++`, execute code via **Run Code**, and mention **Submit Solution**.
- **Talking Points:**
  - Emphasize security isolation: untrusted student code **never executes on Express** — it runs inside external isolated Judge0 CE containers with hidden test cases stripped from frontend APIs.
  - Switch briefly to **Study To-Do Tracker** (add a task) and **Progress & Streak** (real database-backed statistics without fake streaks).

### Minute 4:30 – 5:45 | Help, Support & Admin Governance (`/dashboard` -> `/admin/login` -> `/admin/dashboard`)
- **Action:** Open **Help & Feedback**, submit a quick ticket (`TKT-...`), then switch to Admin Portal (`/admin/dashboard` -> **Support & Feedback**), reply to the ticket, and jump back to the Student Navbar **Notification Bell**.
- **Talking Points:**
  - Show the unread notification badge turning from `1` to `0` on click and navigating directly to the ticket thread.
  - Briefly tour **Admin PYQ Moderation** and **AI Monitoring / Audit Logs** to prove role-based governance (`401`/`403` isolation).

### Minute 5:45 – 6:30 | Closing Architecture, Security & Q&A Transition
- **Talking Points:** Summarize `0` production `npm audit` vulnerabilities, `bcryptjs` 12-round hashing, NoSQL operator stripping, fail-closed `JWT_SECRET`, and gridFS durability. Ready for viva questions!

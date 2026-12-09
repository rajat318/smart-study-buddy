# Resume, LinkedIn & Portfolio Descriptions — Smart Study Buddy

---

## 1. Resume Project Entry (Technical Bullet Points)

**Smart Study Buddy — Full-Stack Multi-Degree Academic & AI Learning Platform**  
*React 19, TypeScript, Express, MongoDB Atlas (Mongoose + GridFS), Tailwind CSS v4, `@google/genai`, Monaco Editor, Judge0 CE*  
- Engineered a full-stack multi-degree learning platform (**B.Tech**, **BCA**, **Law**, **Multimedia**) unifying curriculum catalogs, PDF Notes/PYQ archives, AI study tools, coding practice, productivity tracking, and student support under strict **JWT RBAC** (`student` & `admin`).
- Implemented permanent document storage using **MongoDB GridFS** (`academic_pdfs`, `quarantine_pdfs`, `support_attachments`) with `pdf-lib` structural checks, SHA-256 duplicate rejection, magic-byte PNG/JPEG/WebP image validation, and byte-range HTTP `206` PDF streaming.
- Integrated Google Gemini (`@google/genai`) server-side with `gemini-3.5-flash-lite`/`gemini-3.5-flash` fallback, rate limiters, prompt-injection delimiters, AST Markdown XSS protection (`react-markdown`), and isolated remote code execution (`Python`, `JS`, `C`, `C++`, `Java`) via Judge0 CE without exposing hidden test cases.
- Built a private human **Help, Support & Feedback Center** (`TKT-...` reference IDs, reply threads, ticket reopening, upserted ratings without stat inflation, and navbar unread notifications) backed by automated TypeScript, API E2E, and headless Chromium CDP (`360px`–`1920px`) test suites.

---

## 2. LinkedIn Project Description

> Excited to share **Smart Study Buddy**, a full-stack academic platform I built to unify multi-degree curriculum resources, verified question paper archives, coding practice, productivity analytics, and context-aware AI assistance for undergraduate students (**B.Tech**, **BCA**, **Law**, and **Multimedia**).
>
> Key engineering highlights:
> - **Permanent Cloud-Safe File Storage:** Engineered private quarantine and public byte-range PDF streaming via **MongoDB GridFS** so faculty notes, community PYQ contributions, and support screenshots survive container restarts.
> - **Isolated Code Execution & Safe AI:** Integrated **Monaco Editor** with **Judge0 CE** (`Python`, `JS`, `C`, `C++`, `Java`) ensuring zero local code execution on Express, paired with server-side **Gemini AI** tools protected by prompt-injection wrappers, rate limits, and AST-only Markdown rendering.
> - **Production Hardening:** Enforced `bcryptjs` hashing, `JWT` role-based access control, NoSQL operator stripping, `0` `npm audit --omit=dev` vulnerabilities, and headless Chromium responsive verification across `360px` to `1920px`.
>
> Code: https://github.com/rajat318/smart-study-buddy

---

## 3. Portfolio Case Study Summary

### Overview
Undergraduate students frequently rely on scattered file links, outdated question papers, disconnected timers, and generic AI chatbots unaware of their degree or semester. **Smart Study Buddy** solves this by centralizing curriculum navigation, peer/faculty academic archives, isolated coding execution, Pomodoro/To-Do analytics, and a moderated support desk inside one responsive web application.

### Technical Architecture Decisions
- **Unified Node/Express + Vite SPA:** Serves bundled React 19 lazy chunks and REST/GridFS endpoints from a single Render-compatible Node process (`dist/server.cjs`), eliminating cross-origin session complexity.
- **Zero-Trust Security & Storage Isolation:** Unverified student PYQ uploads stay isolated in `quarantine_pdfs` until automated AI/deterministic checks or human faculty moderation approve publication; support attachments require owner or admin JWTs; and hidden coding test cases remain strictly server-side.

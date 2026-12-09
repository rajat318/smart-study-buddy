# Architecture & Workflow Diagrams — Smart Study Buddy

This document contains verified **Mermaid** diagrams modeling the production architecture, authentication flows, database relationships, AI pipeline, PYQ moderation, persistent GridFS storage, support/notifications, and CI/CD deployment pipeline.

---

## 1. Overall System Architecture

```mermaid
flowchart TD
    U1["Student Browser (React 19 + Vite SPA)"]
    U2["Admin Browser (AdminLayout SPA)"]
    EX["Express 4 Backend (server.ts -> dist/server.cjs)"]
    SEC["Security Layer: CORS, HSTS, NoSQL Strip, Rate Limiters, JWT/RBAC"]
    DB["MongoDB Atlas (Mongoose 9 ODM · 41 Collections)"]
    GFS["MongoDB GridFS Buckets (academic_pdfs, quarantine_pdfs, support_attachments)"]
    GEM["Google Gemini API (@google/genai · Server-Side Only)"]
    SBX["Isolated Coding Sandbox (Judge0 CE / Custom Piston HTTP)"]

    U1 -->|"HTTPS JSON + Multipart + Bearer JWT"| EX
    U2 -->|"HTTPS JSON + Multipart + Admin JWT"| EX
    EX --> SEC
    SEC --> DB
    SEC --> GFS
    SEC -->|"Sanitized Prompts & Timeouts"| GEM
    SEC -->|"Untrusted Code Relay Only"| SBX
```

---

## 2. Student Authentication Workflow

```mermaid
sequenceDiagram
    actor Student
    participant UI as "React SPA (/login)"
    participant API as "Express (/api/auth/*)"
    participant DB as "MongoDB (platformusers)"

    Student->>UI: Submit registration or login credentials
    UI->>API: POST /api/auth/register or /api/auth/login
    API->>API: authRateLimiter + stripNoSqlOperators
    API->>DB: Query PlatformUserModel by email
    alt Register new student
        API->>API: bcrypt.hash(password, 12)
        API->>DB: Insert PlatformUser (role='student')
    else Existing student login
        API->>API: bcrypt.compare(password, hash)
        API->>API: Verify status !== 'suspended'
    end
    API->>API: signAuthToken({ id, email, role }, '7d')
    API-->>UI: HTTP 200/201 { user, token }
    UI->>UI: Persist session in localStorage ('smart-study-buddy-user')
    UI->>API: GET /api/auth/me (verify active token & suspension state)
```

---

## 3. Admin Authentication and Authorization

```mermaid
sequenceDiagram
    actor Admin
    participant UI as "Admin Portal (/admin/login)"
    participant API as "Express (/api/auth/admin/login)"
    participant MW as "verifyAdminToken Middleware"
    participant DB as "MongoDB (platformusers, adminauditlogs)"

    Admin->>UI: Navigate to /admin or /admin/login and submit credentials
    UI->>API: POST /api/auth/admin/login
    API->>DB: Find user with role='admin'
    API->>API: bcrypt.compare(password, hash)
    API->>DB: Write ADMIN_LOGIN to AdminAuditLogModel
    API-->>UI: { user (role='admin'), token }
    UI->>MW: Subsequent /api/admin/* calls with Bearer token
    MW->>MW: Verify JWT signature & expiry + role === 'admin'
    MW-->>UI: 403 Forbidden if role !== 'admin'
```

---

## 4. MongoDB Database Relationships

```mermaid
erDiagram
    PLATFORM_USERS ||--o{ TODOS : owns
    PLATFORM_USERS ||--o{ STUDY_PLANS : owns
    PLATFORM_USERS ||--o{ FOCUS_SESSIONS : logs
    PLATFORM_USERS ||--o{ QUIZ_RESULTS : submits
    PLATFORM_USERS ||--o{ CODE_SUBMISSIONS : submits
    PLATFORM_USERS ||--o{ ROADMAP_PROGRESSES : tracks
    PLATFORM_USERS ||--o{ PYQ_CONTRIBUTIONS : uploads
    PLATFORM_USERS ||--o{ SUPPORT_TICKETS : opens
    PLATFORM_USERS ||--o{ STUDENT_FEEDBACKS : submits
    PLATFORM_USERS ||--o{ STUDENT_NOTIFICATIONS : receives

    DEGREES ||--o{ SEMESTER_CONFIGS : defines
    DEGREES ||--o{ SUBJECTS : contains
    DEGREES ||--o{ CAREER_ROADMAPS : maps
    SUBJECTS ||--o{ PDF_NOTES : attaches
    SUBJECTS ||--o{ PYQS : catalogs
    SUBJECTS ||--o{ RESOURCES : curates
    PROBLEMS ||--o{ CODE_SUBMISSIONS : evaluates
    SUPPORT_TICKETS ||--o{ SUPPORT_MESSAGES : threads
    PYQ_CONTRIBUTIONS ||--o| PYQS : publishes_into
```

---

## 5. AI Request Processing

```mermaid
flowchart TD
    REQ["Client AI Request (/api/ai/*, /api/code/ai-help, /api/career/guidance)"]
    RL["aiRateLimiter (25 req/min per user/IP)"]
    CACHE["In-Memory TTL Response Cache + In-Flight Dedupe"]
    SAN["sanitizeAcademicText + wrapUntrustedAcademicContent + PROMPT_INJECTION_GUARD"]
    PRIM["Primary Model: gemini-3.5-flash-lite (withTimeout 25s)"]
    FALL["Fallback Model on Transient Error: gemini-3.5-flash"]
    LOG["AiUsageLogModel Telemetry (non-blocking)"]
    RES["Validated Structured JSON or Safe Error (429 / 503 / 504)"]

    REQ --> RL --> CACHE
    CACHE -->|"Cache Hit"| RES
    CACHE -->|"Cache Miss"| SAN --> PRIM
    PRIM -->|"Success"| LOG --> RES
    PRIM -->|"Transient 429/502/503/504"| FALL
    FALL --> LOG --> RES
```

---

## 6. PYQ Contribution and Moderation

```mermaid
flowchart TD
    SUB["Student Uploads PYQ PDF (/api/pyqs/contribute)"]
    VAL["Multer 50MB + inspectPdfDocument (%PDF- + pdf-lib page check)"]
    DUP["SHA-256 Exact Duplicate Check (pyqs + pyqcontributions)"]
    QUAR["Store Privately in GridFS quarantine_pdfs (Blocked on /uploads/*)"]
    AI["Gemini AI Screening (Metadata Match, Readability, Privacy, Prompt Injection Guard)"]
    DEC{"Eligible & Auto-Publish Enabled?"}
    PUB["Promote to GridFS academic_pdfs & Publish in PyqModel"]
    MOD["Queue Under Admin Review (AdminPyqManager)"]
    REJ["Status: Rejected / Pending Retry (Quota Outage Safe)"]

    SUB --> VAL --> DUP --> QUAR --> AI --> DEC
    DEC -->|"Yes"| PUB
    DEC -->|"Review Needed / AutoPublish Off"| MOD
    DEC -->|"Invalid / Non-PYQ"| REJ
    MOD -->|"Admin Approve"| PUB
    MOD -->|"Admin Reject"| REJ
```

---

## 7. Persistent Document Storage

```mermaid
flowchart LR
    UPL["Authenticated Upload (PDF Note, PYQ PDF, or Support Screenshot PNG/JPEG/WebP)"]
    CHK["Deterministic Inspection (pdf-lib OR PNG/JPEG/WebP Magic Bytes)"]
    GFS1["GridFS Bucket: academic_pdfs (Public Published Notes & PYQs)"]
    GFS2["GridFS Bucket: quarantine_pdfs (Private Unverified PYQs)"]
    GFS3["GridFS Bucket: support_attachments (Private Ticket & Feedback Screenshots)"]
    STRM1["/uploads/*.pdf -> Byte Range Stream (200 / 206)"]
    STRM2["/api/pyq-contributions/:id/file -> Owner or Admin JWT Only"]
    STRM3["/api/support/attachments/:fileKey -> Owner or Admin JWT Only"]

    UPL --> CHK
    CHK -->|"Published Note/PYQ"| GFS1 --> STRM1
    CHK -->|"Unverified PYQ"| GFS2 --> STRM2
    CHK -->|"Support Screenshot"| GFS3 --> STRM3
```

---

## 8. Support Ticket and Feedback Workflow

```mermaid
sequenceDiagram
    actor Student
    participant UI as "HelpFeedbackHub + NotificationBell"
    participant API as "Support & Feedback API"
    participant DB as "MongoDB + GridFS support_attachments"
    actor Admin as "Faculty Admin (AdminSupportManager)"

    Student->>UI: Submit ticket + optional screenshot
    UI->>API: POST /api/support/tickets (multipart PNG/JPEG/WebP)
    API->>API: inspectImageBuffer + 3-min duplicate guard
    API->>DB: Save GridFS image + SupportTicket (TKT-...) + SupportMessage
    Admin->>API: GET /api/admin/support/tickets (search & filters)
    Admin->>API: POST /api/admin/support/tickets/:id/reply
    API->>DB: Save admin SupportMessage + StudentNotification (isRead=false)
    UI->>API: GET /api/notifications (poll/open bell)
    API-->>UI: Unread badge + notification summary
    Student->>UI: Click notification -> PATCH /api/notifications/:id/read -> View & Follow-up/Reopen
```

---

## 9. GitHub-to-Render Deployment Pipeline

```mermaid
flowchart LR
    DEV["Developer Verification (npm run lint + npm run build + CDP + API E2E + Secret Scan)"]
    GIT["Git Commit & Push to origin/main (github.com/rajat318/smart-study-buddy.git)"]
    REN["Render Web Service Auto-Deploy (render.yaml / Dockerfile)"]
    BLD["Render Build: npm ci && npm run build (dist/ + dist/server.cjs)"]
    RUN["Render Runtime: node dist/server.cjs (PORT + NODE_ENV=production)"]
    HLTH["Health Check Probe: GET /api/health (MongoDB Atlas + AI + Judge0 Status)"]

    DEV --> GIT --> REN --> BLD --> RUN --> HLTH
```

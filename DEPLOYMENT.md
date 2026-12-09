# Deployment & Hosting Guide — Smart Study Buddy

This guide covers architecture choices, persistent PDF storage analysis, environment setup, and step-by-step free/low-cost deployment for **Smart Study Buddy** as an academic project.

---

## 1. Recommended Hosting Architecture (Simplest for University Projects)

Deploy the Express server and built React bundle (`npm run build` -> `dist/` + `dist/server.cjs`) as **one unified Node.js Web Service**, paired with **MongoDB Atlas** and **Google Gemini API**:

```text
Student / Admin Browser
        │ HTTPS
        ▼
Unified Node Web Service (Express + static dist/)
   ├── MongoDB Atlas (M0 Free Tier, 512 MB)
   ├── Persistent Volume mounted at UPLOADS_DIR (if hosting admin-uploaded PDFs permanently)
   ├── Google Gemini API (Free AI Studio tier / pay-as-you-go Flash)
   └── Isolated Remote Sandbox (Judge0 CE default; optional self-hosted Piston/Judge0)
```

Why a single unified service instead of split static frontend + backend?
- Eliminates cross-origin cookie/CORS complexity (same-host CORS works out of the box).
- Single build command (`npm run build`) and single health check (`GET /api/health`).
- Zero extra orchestration overhead.

---

## 2. Hosting Platform Evaluation & Estimated Monthly Cost

| Component | Recommended Option | Free Tier Available? | Key Limitations & Notes | Estimated Cost |
|---|---|---|---|---|
| **App Hosting (Backend + SPA)** | **Render Web Service** (Starter or Free) or **Railway** | Yes (Render Free / Railway Trial) | Render Free sleeps after 15 min idle (30–50s cold start; login automatically retries HTTP 503 wakeups) | **\$0/mo** (demo/sleeping) or **\$7/mo** (always-on) |
| **Database** | **MongoDB Atlas M0** | Yes (Permanent Free Tier) | 512 MB storage, shared RAM; stores curriculum, user records, and GridFS PDF buckets | **\$0/mo** |
| **PDF & Image Storage** | **MongoDB GridFS (`academic_pdfs`, `quarantine_pdfs`, `support_attachments`)** | Yes (Included in MongoDB Atlas M0) | Persists faculty PDFs, published PYQs, private quarantined submissions, and private support screenshots across Render restarts/redeploys with zero extra credentials; shares the 512 MB Atlas M0 quota | **\$0/mo** |
| **AI Service** | **Google Gemini API (AI Studio)** | Yes (Free rate-limited tier) | Subject to RPM/RPD quota limits; `gemini-3.5-flash-lite` + server caching minimize usage | **\$0/mo** (within free quota) |
| **Coding Arena Execution** | **Judge0 CE (`https://ce.judge0.com`)** or self-hosted Judge0/Piston | Yes (`ce.judge0.com` free public sandbox, zero API key required) | Public Judge0 CE is rate-limited under heavy traffic; configurable via `JUDGE0_API_URL`/`JUDGE0_API_KEY` or `PISTON_API_URL` | **\$0/mo** (default) |

**Total Monthly Cost for Academic Demo:** **\$0/month** (Render Free / Railway Trial + Atlas M0 + Gemini Free Tier), with **\$4–\$7/month** only if 24/7 uptime, attached persistent disk for uploaded PDFs, or Linux VPS execution isolation is desired.

---

## 3. Persistent File Storage & Cold-Start Behavior

### Permanent PDF Storage (MongoDB GridFS)
Uploaded PDF Notes (`uploads/notes/`), published PYQs (`uploads/pyqs/`), and private quarantined student PYQ submissions are automatically mirrored and streamed through **MongoDB GridFS** (`academic_pdfs` and `quarantine_pdfs` buckets) whenever MongoDB is connected:
- Files survive Render Free instance restarts and container redeployments even when local container `./uploads` files are discarded.
- Private unverified PYQ contributions are stored exclusively in `quarantine_pdfs` and streamed only via JWT-authenticated owner/admin checks (`/api/pyq-contributions/:id/file`).
- Optionally, setting `UPLOADS_DIR=/var/data/uploads` on VPS/Render Starter adds local disk cache persistence on top of GridFS.

### Render Free Cold-Start Limitation
On Render's \$0 Free tier, web services spin down after ~15 minutes of inactivity and take ~30–50 seconds to cold-start on the next request. The application provides a lightweight `/api/health` endpoint, optimized MongoDB connection pooling, and graceful client retry handling on HTTP `503` during database wake-up without artificial traffic or keep-alive loops.

---

## 4. Production Deployment Checklist

### A. Provision MongoDB Atlas (`M0`)
1. Create a free M0 cluster in MongoDB Atlas.
2. Create a database user (`readWrite` on `smart-study-buddy`).
3. Restrict Network Access or allow the hosting provider's outbound IPs / Atlas Access List cleanly.
4. Copy the SRV connection string for `MONGODB_URI`.

### B. Required Environment Variables
Set the following on the hosting provider (see `.env.example` for template):
- `NODE_ENV=production`
- `TRUST_PROXY=true`
- `MONGODB_URI=<Atlas connection string>`
- `JWT_SECRET=<random >= 32-byte hex string>`
- `ADMIN_EMAIL=<faculty-admin-email>`
- `ADMIN_PASSWORD=<strong >= 12-char password>` (used on fresh production DB to initialize admin safely—never uses `'adminpassword'`)
- `GEMINI_API_KEY=<Google AI Studio key>`
- `GEMINI_MODEL=gemini-3.5-flash-lite`
- `GEMINI_FALLBACK_MODEL=gemini-3.5-flash`
- `APP_URL=https://<your-domain>`
- `ALLOWED_ORIGINS=https://<your-domain>`
- `UPLOADS_DIR=/var/data/uploads` (when using a mounted persistent disk)

### C. Option 1 — Deploy with Docker
```bash
docker build -t smart-study-buddy .
docker run -d \
  -p 3000:3000 \
  --env-file .env.production \
  -v study_buddy_uploads:/app/uploads \
  --name smart-study-buddy \
  smart-study-buddy
```
Verify readiness: `curl http://localhost:3000/api/health`

### D. Option 2 — Deploy via Render Blueprint (`render.yaml`)
1. Connect the GitHub repository in Render (`New +` -> `Blueprint`).
2. Render detects `render.yaml` automatically (`buildCommand: npm ci && npm run build`, `startCommand: npm start`, `healthCheckPath: /api/health`).
3. Supply secret values (`MONGODB_URI`, `GEMINI_API_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `APP_URL`, `ALLOWED_ORIGINS`) in the Render dashboard.
4. Attach a Persistent Disk at `/var/data/uploads` and update `UPLOADS_DIR=/var/data/uploads` if faculty PDF uploads must persist across redeploys.

### E. Coding Arena Execution Configuration (Judge0 CE / Optional Self-Hosted Sandbox)
Smart Study Buddy defaults cleanly to the free isolated **Judge0 CE** execution sandbox (`https://ce.judge0.com`) with zero API key needed for standard Python, JavaScript, C, C++, and Java execution.
To override with a dedicated Judge0 instance or self-hosted Piston container:
```env
CODE_EXECUTION_PROVIDER="judge0" # or "piston"
JUDGE0_API_URL="https://ce.judge0.com"
JUDGE0_API_KEY="" # optional X-Auth-Token / RapidAPI key
```
Or run self-hosted Piston on a Linux host supporting cgroups (`PISTON_API_URL="http://<piston-host>:2000/api/v2"`).

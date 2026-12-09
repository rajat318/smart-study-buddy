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
| **App Hosting (Backend + SPA)** | **Render Web Service** (Starter or Free) or **Railway** | Yes (Render Free / Railway Trial) | Render Free sleeps after 15 min idle (30–50s cold start) and has **ephemeral disk**; Render Starter (\$7/mo) supports persistent disks | **\$0/mo** (demo/sleeping) or **\$7/mo** (always-on + disk) |
| **Database** | **MongoDB Atlas M0** | Yes (Permanent Free Tier) | 512 MB storage, shared RAM; sufficient for thousands of users, subjects, quizzes, and submissions | **\$0/mo** |
| **PDF Storage** | Mounted Persistent Volume via `UPLOADS_DIR` (or Cloudflare R2 / S3) | Free on local Docker/VPS; R2 has 10 GB free tier (requires adapting Multer to S3 client) | **Critical:** Container-local `./uploads` is wiped on PaaS redeploys unless backed by a persistent disk or object storage | **\$0/mo** (Docker volume / VPS) or **\$0.25/GB/mo** (Render Disk) |
| **AI Service** | **Google Gemini API (AI Studio)** | Yes (Free rate-limited tier) | Subject to RPM/RPD quota limits; `gemini-3.5-flash-lite` + server caching minimize usage | **\$0/mo** (within free quota) |
| **Coding Arena Execution** | **Judge0 CE (`https://ce.judge0.com`)** or self-hosted Judge0/Piston | Yes (`ce.judge0.com` free public sandbox, zero API key required) | Public Judge0 CE is rate-limited under heavy traffic; configurable via `JUDGE0_API_URL`/`JUDGE0_API_KEY` or `PISTON_API_URL` | **\$0/mo** (default) |

**Total Monthly Cost for Academic Demo:** **\$0/month** (Render Free / Railway Trial + Atlas M0 + Gemini Free Tier), with **\$4–\$7/month** only if 24/7 uptime, attached persistent disk for uploaded PDFs, or Linux VPS execution isolation is desired.

---

## 3. Persistent File Storage Limitation & Solution

### Important Limitation
By default, uploaded PDF Notes (`uploads/notes/`) and PYQs (`uploads/pyqs/`) are written to local disk using `multer.diskStorage`.
- On **VPS / Dedicated Docker Host** with a named volume or bind mount pointed at `UPLOADS_DIR=/var/data/uploads`, uploaded files persist cleanly across container rebuilds and restarts.
- On **stateless / ephemeral PaaS free tiers** (Render Free, Railway without Volume, Vercel Serverless, Cloud Run without GCS), local container files **do NOT survive redeploys or instance restarts**. Do **not** assume ephemeral local disk uploads persist across cloud redeploys.

### Supported Configuration (`UPLOADS_DIR`)
Set `UPLOADS_DIR=/var/data/uploads` whenever attaching a persistent disk/volume. On startup, `server.ts` preserves all existing files in `UPLOADS_DIR` and copies any missing bundled sample `seed-*.pdf` files non-destructively.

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
- `GEMINI_FALLBACK_MODEL=gemini-3.6-flash`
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

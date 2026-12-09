# Contributing Guidelines — Smart Study Buddy

Contributions are welcome provided they maintain code quality, type safety, security isolation, and accurate documentation.

## Development Workflow

1. **Fork & Clone:**
   ```bash
   git clone https://github.com/rajat318/smart-study-buddy.git
   cd smart-study-buddy
   npm install
   ```
2. **Environment Configuration:**
   - Copy `.env.example` to `.env.local` and configure `MONGODB_URI`, `JWT_SECRET`, and optionally `GEMINI_API_KEY`.
   - **Never** commit `.env`, `.env.local`, API keys, database passwords, `node_modules/`, or `dist/`.
3. **Code Standards:**
   - Keep TypeScript strictly typed (`npm run lint` must exit `0`).
   - Protect all private student endpoints with `authenticateToken` and user ownership checks (`req.user.id`).
   - Protect all admin endpoints with `verifyAdminToken` and record changes with `recordAdminAudit`.
   - Never execute untrusted user code locally inside Express, and never bypass XSS/upload magic-byte validation.
4. **Before Opening a Pull Request:**
   ```bash
   npm run lint
   npm run build
   npm audit --omit=dev --audit-level=moderate
   ```
   Confirm `git status` and `git diff` contain only intentional, secret-free changes.

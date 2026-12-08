---
description: Permanent always-active workspace rule for Smart Study Buddy automatic verification and GitHub updates.
---

# Permanent Project Rule — Automatic GitHub Updates

Applies unconditionally to all future development tasks and phases in the **Smart Study Buddy** workspace.

- **Repository:** `https://github.com/rajat318/smart-study-buddy.git`
- **Target Branch:** `main`

## Mandatory Post-Task Workflow

After successfully completing every development task or phase:

1. **Inspect Changes:** Review all modified and untracked files using `git status` and `git diff`.
2. **Verify Type Safety & Build:** Run `npm run lint` and `npm run build` and ensure both exit `0`.
3. **Verify Functionality:** Run targeted runtime/API/unit verification for the implemented functionality.
4. **Secret & Hygiene Check:** Verify no credentials, `.env` / `.env.local` files, API keys, MongoDB URIs with passwords, JWT secrets, personal data, `node_modules/`, `dist/`, `backups/`, or unnecessary generated logs/temp files are exposed or staged.
5. **Selective Staging:** Stage only relevant, verified project changes (`git add ...`).
6. **Meaningful Commit:** Create a descriptive conventional commit message reflecting the actual changes (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`).
7. **Commit:** Commit the staged changes cleanly (`git commit -m "..."`).
8. **Auto-Push:** Automatically push the commit to `origin/main` (`git push origin main`) without requesting repeated confirmation.
9. **Verify Push:** Confirm `git push` succeeded cleanly and verify the commit SHA (`git rev-parse HEAD`).
10. **Report in Final Summary:** Include the commit message, commit SHA, and push status in the final task report.

## Strict Prohibitions

- **Never** push broken, failing, or untested code.
- **Never** commit `.env`, `.env.local`, credentials, `node_modules`, `dist`, `backups`, or sensitive data.
- **Never** force push (`--force` or `--force-with-lease`).
- **Never** overwrite existing remote history.
- **Never** create empty or artificial commits.
- **Never** change repository visibility.
- **Stop & Report:** If tests fail, secrets are detected, or merge conflicts occur, stop immediately before pushing and report the issue.
- Do not modify unrelated files.
- Update `README.md` whenever major features or setup instructions change.

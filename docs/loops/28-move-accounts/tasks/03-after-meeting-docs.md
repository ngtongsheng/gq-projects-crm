---
tier: standard
why: Docs rewrite across three files that must match what actually happened, plus removal of one-off files
depends: [01, 02]
---
# 03 After the meeting: docs and clean-up
## Goal
Docs describe the accounts as they now are; the one-off skill and script are gone.
## Context
- Runs only after the owner says the meeting is done (loop.md Owner actions C). Read the loop.md Log for any fallback
  used (new domain, reconnected git); ask nothing, the owner's note is the source.
- Supabase transfer keeps refs, URLs and keys, so `src/lib/supabase/test-copy.ts` does not change.
- Supabase orgs: live app in "GQ Projects" (Pro), test copy in "GQ Projects Test" (Free); Tong Sheng is Administrator in
  both. Vercel: team "GQ Projects" (Pro), Tong Sheng has no seat.
## Files to touch
- `docs/environments.md`: Status line, Vercel project line, Supabase table (add org column).
- `docs/handover-migration.md`: mark the moved rows done (date, method); keep GitHub repo, `gq-dev-private`, GCP rows as
  still with Tong Sheng; keep the keep-alive section for the test copy only.
- `docs/debt.md`: one entry: CLAUDE.md step 3 and the `preview` skill say preview links are locked by the free Vercel
  plan; recheck now the team is on Pro.
- Delete `.claude/skills/move-accounts/`, `docs/handover-meeting.md`, `scripts/handover/`.
## Steps
1. Branch from latest `main` in a worktree; make the edits and deletions.
2. `pnpm check`, `pnpm typecheck`, `pnpm test`.
3. Commit, push the branch. Owner pushes it to `main` (loop.md D7).
## Acceptance
- All three checks pass.
- `git grep -n "move-accounts\|vercel-transfer-request"` finds only files under `docs/loops/`.
## Out of scope
Changing preview behaviour; GitHub repo or GCP moves.

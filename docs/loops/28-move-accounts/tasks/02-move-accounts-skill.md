---
tier: standard
why: Writing for a non-developer's agent with pause points and checks; content is given, judgment is in wording and gating
depends: [01]
---
# 02 move-accounts skill for her Claude
## Goal
Her Claude Desktop, on `main`, runs `move-accounts` when she says "move the app to my accounts" and walks her through
the meeting step by step. Tong Sheng gets a one-page list of his own steps.
## Context
- The flow, steps and fallbacks: `docs/loops/28-move-accounts/assets/meeting-flow.md`. Follow its order exactly.
- Match `.claude/skills/deploy/SKILL.md`: frontmatter `name` + `description`, `plain` style, never show her a command or
  ask her to run one, name real buttons in bold.
- Use the `writing-for-agents` skill for wording.
- Her Claude pauses with the ask-question tool at each T step: options "Tong Sheng says done (recommended)" / "Something
  went wrong". On "Something went wrong" it stops and tells her to show Tong Sheng the screen.
- Checks it runs itself: fetch the live URL, `gh workflow run health.yml` + `gh run watch`. Nothing else.
- Loop decisions D2 to D5 in `docs/loops/28-move-accounts/loop.md` explain why; the skill states only what to do.
## Files to touch
- `.claude/skills/move-accounts/SKILL.md` (new): Vicky's side plus pause points.
- `docs/handover-meeting.md` (new): Tong Sheng's steps 2, 5.1 and fallbacks, with exact commands.
- `docs/handover-migration.md`: one line at the top pointing to the transfer method and `docs/handover-meeting.md`.
## Steps
1. Write the skill from the flow. Keep it under ~120 lines.
2. Write `docs/handover-meeting.md` for Tong Sheng.
3. Add the pointer line to `docs/handover-migration.md`.
4. Commit on `loop/28-move-accounts`; push the branch (not `main`).
## Acceptance
- `pnpm check` passes.
- `grep -c "Tong Sheng" .claude/skills/move-accounts/SKILL.md` ≥ 3 (each T step is marked).
- The skill contains no shell command shown to her; the only commands are the two checks her Claude runs.
## Out of scope
Changing other skills, CLAUDE.md, health.yml or any code.

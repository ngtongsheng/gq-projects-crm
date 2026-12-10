# Loop 28: Move the app to Vicky's paid accounts
Orchestrator: standard
## Goal
At today's meeting (2026-12-10) Vicky's Claude guides her through moving the app onto accounts she owns and pays for.
The live database goes to her Supabase Pro org, the test copy to her Supabase Free org, and the Vercel project to her
Vercel Pro team. Tong Sheng does the sending steps. Before the meeting, a branch holds a one-off `move-accounts` skill
and a Vercel claim script, ready for the owner to push to `main`. After the meeting, the docs show the new owners and
the one-off files are gone.
## Decisions
| ID | Decision | Why | Rejected |
|---|---|---|---|
| D1 | Move both Supabase projects and the Vercel project. The GitHub repo, `gq-dev-private` and GCP `gqp-office` stay with Tong Sheng | Those three are the paid or limit-bound ones; a GitHub repo transfer would break the Vercel git link and agent scripts | Moving everything today |
| D2 | Supabase **transfer in place** (project settings, General, Transfer project), not new project plus restore | Ref, URL, API keys, JWT secret, auth users, storage files and DB passwords stay. No env, secret, OAuth or code change. Zero downtime Free to Pro (supabase.com/docs/guides/platform/project-transfer) | New project + `pg_dump` (the path `docs/handover-migration.md` describes) |
| D3 | `gq-crm-prod` goes to her Pro org; `gq-crm-dev` goes to a separate Free org she owns. `health.yml` stays unchanged | Each project in a paid org pays its own compute (about US$10/mo for a second one); the keep-alive already stops the Free test copy pausing | Test copy in the Pro org |
| D4 | Tong Sheng stays **Administrator** in both her Supabase orgs. CI keeps his current `SUPABASE_ACCESS_TOKEN` | Supabase members are free. Transfer needs him in the target org anyway. A legacy full-access token keeps working for a member. Her token would need `gh secret set`, which only repo admins can run | Her token in GitHub secrets |
| D5 | No Vercel seat for Tong Sheng. The project moves by claim code: his account creates a transfer request through the Vercel REST API, and she accepts the claim link into her Pro team | Pro bills per seat; he logs in to her account or instructs her Claude when Vercel needs work | Temporary Member invite |
| D6 | Her Claude drives the meeting through a one-off repo skill `.claude/skills/move-accounts/`, in the `plain` style. It names buttons, waits for her, and runs the checks itself. Steps only Tong Sheng can do are marked and paused on | Her Claude Desktop already runs repo skills from `main`; she never runs commands (`deploy` skill rule) | GitHub issue with instructions |
| D7 | Work on branch `loop/28-move-accounts` in a worktree. The owner pushes it to `main` before the meeting | Agents cannot push `main`; her Claude only sees skills on `main`. Docs, skill and script only, so the deploy changes nothing | |
| D8 | Loop 27 goes to `main` after the migration, as the first deploy from her Vercel team | Keeps the migration and a code change apart; proves her team builds from the public repo | Push before |
| D9 | Checked in the meeting with fallbacks: `gq-projects-crm.vercel.app` still serves after the Vercel transfer (Vercel docs do not promise it); git auto-deploy still triggers; no Supabase GitHub integration blocks the transfer | Unverified in docs | |
| Preflight | Every sign-in, payment, transfer, claim-script run (reads `VERCEL_TOKEN`), `gh variable set` and push to `main` is an owner action. Agents only write the skill, the script and docs; no secret reads, no installers | | Allow rules |
## Tasks
| # | Task | Status | Depends | Tier |
|---|---|---|---|---|
| 01 | Vercel claim script | done | | standard |
| 02 | `move-accounts` skill for her Claude | done | 01 | standard |
| 03 | After the meeting: docs to the new owners, remove the one-off files | done | 01, 02 | standard |
<!-- status: todo | in-progress | done | blocked: <reason> -->
## Owner actions
**A. Before the meeting (after #02)**
1. Push the branch: `git -C ~/work/projects/gq-projects-crm push origin loop/28-move-accounts:main` (rebase on
   `origin/main` first if it moved). Check she pulls `main` before starting.
2. Supabase dashboard, each project, Integrations: if a GitHub connection is listed, disconnect it (it blocks transfer).
3. Create a Vercel token for the claim script (vercel.com/account/tokens, short expiry).

**B. In the meeting** (her Claude runs `move-accounts`, which tells you when): accept her two Supabase org invites, press
Transfer on both projects, run the claim script and send her the link. Commands are in `docs/handover-meeting.md`.

**C. After the meeting**
1. Push loop 27: `git push origin loop/27-audit-debt:main` (rebase first). Check the deploy appears in her Vercel team.
2. Tell the executor "meeting done" so #03 runs; note any fallback used (new domain, reconnected git).
## Log
<!-- one line per event: YYYY-MM-DD · #NN · result · next -->
2026-12-10 · #01 · started · delegate standard
2026-12-10 · #01 · decision · request sends `?slug=ng-tong-shengs-projects`; on 403/404 check token scope, then drop the slug · docs/environments.md records the scope as a team; not verified with auth
2026-12-10 · #01 · done · check, typecheck, 3388 tests pass
2026-12-10 · #02 · started · delegate standard
2026-12-10 · #02 · decision · live check uses curl, health run adds `gh run list`; both may show her a permission box, the skill says to click Allow · WebFetch caches 15 min; `gh run watch` needs a run id
2026-12-10 · #02 · decision · handover doc warns the Supabase Free limit (2) also counts Tong Sheng's own Free projects · he stays Administrator in her Free org (D4)
2026-12-10 · #02 · done · check passes; skill matches meeting flow · owner action A
2026-12-10 · #03 · note · also update repo variable `AUTH_DEV_REDIRECT_URLS` and preview URLs in docs/environments.md (old Vercel scope)
2026-12-10 · vault · ~/work/vault/sessions/gq-projects-crm/2026-12-10-loop-28-move-accounts.md
2026-12-10 · - · owner action A2 and Free limit checked in Chrome: no GitHub connection, no other active Free project · token (A3) is the owner's
2026-12-10 · - · decision · merged main into loop/27-audit-debt and pushed the branch; 3397 tests pass · owner action C1 is now a fast-forward push
2026-12-10 · - · decision · owner asked agents to do meeting steps in Chrome: Supabase invites and transfers, token deletion · sign-ins, card, token creation and push to main stay owner
2026-12-10 · - · meeting: both Supabase projects transferred in Chrome; live app 200, health run 48463302994 green · Vercel next
2026-12-10 · - · note · test org is named "GQ Projects Dev" (not "GQ Projects Test"); #03 docs use the real name
2026-12-10 · - · note · invites arrived as Developer; owner had her change them to Administrator before the transfer
2026-12-10 · - · loop 27 pushed to main (66affd8); deployed from her Vercel team gq-projects1, address unchanged, live 200 · token write access still untested (Migrate prod runs only on migration changes); then #03
2026-12-10 · - · owner approved: deleted Vercel token "Vicky CRM migration"; set `AUTH_DEV_REDIRECT_URLS` to gq-projects1; Auth config run 48469821607 green on DEV and PROD · token write access proven
2026-12-10 · #03 · decision · docs/debt.md rows made false by the move were corrected; handover-migration.md dropped the unused restore steps · keep docs true
2026-12-10 · #03 · done; check, typecheck, 3394 tests pass; no one-off references outside docs/loops · owner pushes branch to main

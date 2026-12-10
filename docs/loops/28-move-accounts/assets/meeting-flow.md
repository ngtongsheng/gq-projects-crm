# Meeting flow (source for the move-accounts skill and docs/handover-meeting.md)

Roles: **V** = Vicky, guided by her Claude. **T** = Tong Sheng on his laptop. Her Claude waits for "done" after every
T step. Her Claude never shows her a command.

## 0. Ready check (her Claude, no clicks)
- On latest `main`. Live app https://gq-projects-crm.vercel.app answers (fetch it). Tell her: about 40 minutes, the
  team can keep working, nothing goes offline.
- Ask: does she have the company card to hand (two sign-ups ask for it)?

## 1. Supabase orgs (V)
1. supabase.com, sign up or sign in with her company Google account (`@gqprojects.com.my`).
2. Create organization "GQ Projects", plan **Pro** (card). Create a second organization "GQ Projects Test", plan **Free**.
3. In each org: Team, Invite, Tong Sheng's Supabase login email (he tells her), role **Administrator**.

## 2. Supabase transfer (T)
1. Accept both invites (same Supabase account he owns the projects with).
2. `gq-crm-prod`: Project settings, General, Transfer project, target "GQ Projects", wait for checks, Transfer project.
3. `gq-crm-dev`: same, target "GQ Projects Test".
4. Any blocker box: GitHub connection (disconnect, retry); Free project limit on the Test org (pause or delete an
   unused Free project she owns).

## 3. Check Supabase (her Claude)
- Live app answers; sign-in page loads.
- Run `gh workflow run health.yml`, then watch it (`gh run watch`) to green. Red: read the failing step, tell T.
- Ask her to open the app and sign in with Google once. Works = database, auth and Google sign-in all moved.

## 4. Vercel team (V)
1. vercel.com, sign up with her company Google account. Create team "GQ Projects", plan **Pro** (card).

## 5. Vercel claim (T, then V)
1. T: `read -rs VERCEL_TOKEN && export VERCEL_TOKEN`, then
   `node scripts/handover/vercel-transfer-request.mjs`. Send her the printed link (valid 24 h).
2. V: opens the link while signed in to Vercel, picks team "GQ Projects", accepts. Takes 10 s to 10 min.

## 6. Check Vercel (her Claude, then V)
- Fetch https://gq-projects-crm.vercel.app. Answers: done. No answer after 10 min: fallback A.
- V: in the project, Settings, Git: repo `ngtongsheng/gq-projects-crm` shown as connected. Not connected: fallback B.
- V: Settings, Environment Variables lists four names (Supabase URL, publishable key, secret key,
  `ALLOWED_EMAIL_DOMAINS`). Missing: tell T (values are in his Supabase dashboards).

## 7. Finish (her Claude)
- One plain summary: what is now on her accounts and paid by her; what stays with T (GitHub repo, Google sign-in
  project, test-copy keys repo).
- Tell her T will put the waiting update (loop 27) live next; it is the first change her Vercel team builds.

## Fallbacks (T)
- **A, app address changed:** read the new `*.vercel.app` domain from Vercel. Then
  `gh variable set AUTH_PROD_SITE_URL` and `AUTH_PROD_REDIRECT_URLS` to it, `gh workflow run auth-config.yml`;
  GCP `gqp-office` consent screen: home page and authorised domain to the new domain.
- **B, git not connected:** T signs in to her Vercel account on her laptop, Settings, Git, Connect, pick the repo.
  Needs the Vercel GitHub app to allow the repo; grant it from his GitHub if asked.
- **Transfer refused or stuck:** stop. Nothing has changed until a transfer completes; retry another day.

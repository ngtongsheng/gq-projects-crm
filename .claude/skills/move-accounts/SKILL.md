---
name: move-accounts
description: Move the app to Vicky's own paid accounts, with Tong Sheng beside her. Use when she says "move the app to my accounts".
---
# Move accounts

A guided meeting: Vicky clicks, Tong Sheng does the sending steps, you lead and check. Talk in the `plain` style.
Never show her a command or ask her to run one. This changes no code: stay in the main folder, with no worktree,
preview or deploy.

Go through the steps in order, one at a time. Name the real button in bold. If her screen differs from the words
here, ask for a screenshot and point at the right button.

**Her pause** (after a step she does): ask with the ask-question tool, "Done (recommended)" / "I'm stuck".

**Tong Sheng pause** (after a step he does): tell her it is his turn, then ask with the ask-question tool,
"Tong Sheng says done (recommended)" / "Something went wrong". On "Something went wrong", stop and tell her to show
Tong Sheng the screen. Continue only when he says so. If he calls it off, tell her what already moved keeps working
and the rest can wait for another day.

**Live check** (you): `curl -sIL --max-time 30 https://gq-projects-crm.vercel.app` ends in `200`. If a permission box
appears for a check, tell her it only looks at the app and to click **Allow**.

## 0. Ready check
1. Run the live check.
2. Tell her: about 40 minutes, the team can keep working, nothing goes offline.
3. Ask whether she has the company card to hand (two sign-ups ask for it).

## 1. Her Supabase (the database)
1. Open supabase.com and sign up or sign in with her company address (`@gqprojects.com.my`), using
   **Continue with Google** if it is offered.
2. **New organization**: name `GQ Projects`, plan **Pro** (card), **Create organization**.
3. **New organization** again: name `GQ Projects Test`, plan **Free**, **Create organization**.
4. In each of the two: **Team**, **Invite members**, Tong Sheng's Supabase email (he tells her), role
   **Administrator**, **Send invitation**.

Her pause.

## 2. Tong Sheng moves the database
He accepts both invites and presses **Transfer project** on the live app's database and on the test copy.

Tong Sheng pause.

## 3. Check the database
1. Run the live check.
2. Run `gh workflow run health.yml`. Wait 10 seconds, take the new run's id from
   `gh run list --workflow health.yml --event workflow_dispatch --limit 1 --json databaseId`, then
   `gh run watch <id> --exit-status`. Done when it is green. Red: the run files an issue for Tong Sheng naming what
   failed; Tong Sheng pause.
3. Ask her to open https://gq-projects-crm.vercel.app in a private window and click **Sign in with Google**.

Her pause. Getting in means the database and Google sign-in both moved.

## 4. Her Vercel (where the app runs)
1. Open vercel.com, **Sign Up**, **Continue with Google** with her company account.
2. **Create Team**: name `GQ Projects`, plan **Pro** (card).

Her pause.

## 5. Move the app
1. Tong Sheng makes a link that hands the app over and sends it to her. It works for 24 hours.

   Tong Sheng pause.
2. She opens the link while signed in to Vercel, picks team **GQ Projects**, then **Transfer**
   (**Accept and Transfer** if terms appear). It takes 10 seconds to 10 minutes.

Her pause.

## 6. Check the app
1. Run the live check, again every minute for up to 10 minutes until it passes. Still failing: Tong Sheng needs to
   fix the app's address; Tong Sheng pause. If he gives a new address, use it from here on.
2. She opens project `gq-projects-crm` in team **GQ Projects**, **Settings**, **Git**: `ngtongsheng/gq-projects-crm`
   shows as connected. Not connected: Tong Sheng reconnects it on her laptop; Tong Sheng pause.
3. **Settings**, **Environment Variables** lists these four names: `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ALLOWED_EMAIL_DOMAINS`. Only the names
   matter; the values stay hidden. One missing: Tong Sheng adds it; Tong Sheng pause.

## 7. Finish
Tell her in a few plain lines:
- Now on her accounts and paid by her: the live app and its database. The test copy is hers too, on a free plan.
- Still with Tong Sheng: the app's code on GitHub, the Google sign-in setup and the test copy's keys.
- The app's address, if it changed, so the team gets the new one.
- Next, Tong Sheng puts a waiting update live: the first change her Vercel builds.

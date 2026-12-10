# Account move meeting: Tong Sheng's steps

Vicky says "move the app to my accounts" and her Claude runs `.claude/skills/move-accounts/`. It pauses for you at
each step below. Tell her your Supabase login email when it asks her to invite you (role **Administrator**).

## Step 2: Supabase transfer

Use the Supabase account that owns the projects today.

1. Accept both invites: `GQ Projects` and `GQ Projects Test`.
2. `gq-crm-prod`: **Project settings**, **General**, **Transfer project**, target `GQ Projects`, wait for the checks,
   **Transfer Project**.
3. `gq-crm-dev`: the same, target `GQ Projects Test`.

"Project cannot be transferred" box:
- GitHub connection: disconnect it, retry.
- Free project limit: pause an unused Free project. The limit (2) counts every organization where an Owner or
  Administrator of the target has that role, so yours count as well as hers
  (https://supabase.com/docs/guides/platform/billing-on-supabase).

A transfer has no undo button; moving back means another transfer.

## Step 5: Vercel claim link

After she has created her Pro team `GQ Projects`. In the repo root, on latest `main`:

```sh
read -rs VERCEL_TOKEN && export VERCEL_TOKEN && node scripts/handover/vercel-transfer-request.mjs
```

Paste the token at the silent prompt and press Enter. Send her the printed link privately (valid 24 h; anyone who has
it can claim the project, so never put it in an issue).

403 or 404: check the token's scope first (`ng-tong-shengs-projects`), then remove `?slug=ng-tong-shengs-projects`
from `ENDPOINT` in the script and run it again.

## Fallbacks

**A. App address changed** (`gq-projects-crm.vercel.app` stops answering 10 minutes after the claim). Read the new
`*.vercel.app` domain from her Vercel project, then, with `<domain>` replaced:

```sh
gh variable set AUTH_PROD_SITE_URL --body "https://<domain>"
gh variable set AUTH_PROD_REDIRECT_URLS --body "https://<domain>/**"
gh workflow run auth-config.yml
```

Then GCP project `gqp-office`, consent screen branding: change the home page and authorised domain to `<domain>`.
Tell her Claude the new address.

**B. Git not connected.** Sign in to her Vercel account on her laptop: project, **Settings**, **Git**, **Connect**,
pick `ngtongsheng/gq-projects-crm`. If asked, allow the repo for the Vercel GitHub app from your GitHub account.

**Environment variable missing.** Add it in her Vercel project; values are in your Supabase dashboard (API Keys), and
`ALLOWED_EMAIL_DOMAINS` is in `docs/environments.md`.

**Health check red** (step 3). Read the "Urgent: CRM health check failed" issue it opens.

**Transfer refused or stuck.** Stop. Nothing changes until a transfer completes; whatever already moved keeps working.
Retry another day.

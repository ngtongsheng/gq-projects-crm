---
tier: standard
why: Version-sensitive REST API that must be checked against live docs; small but must work first time in the meeting
depends: []
---
# 01 Vercel claim script
## Goal
Tong Sheng runs one command on his laptop and gets a claim link Vicky opens to move Vercel project `gq-projects-crm`
from his Hobby account into her Pro team (loop.md D5).
## Context
- Vercel docs (fetched 2026-12-10, https://vercel.com/docs/projects/transferring-projects): a transfer to a team owned
  by another account uses a transfer request. `POST /projects/{idOrName}/transfer-request` returns a code valid 24 h;
  the receiver accepts at `https://vercel.com/claim-deployment?code=<code>`. Confirm the API version prefix, query
  params (`teamId` is absent for a Hobby account) and response shape in the REST API reference before coding.
- Project: `gq-projects-crm`, currently on the Hobby scope `ng-tong-shengs-projects` (`docs/environments.md`).
- Token: `VERCEL_TOKEN` from the environment only. The owner sets it with `read -rs VERCEL_TOKEN && export VERCEL_TOKEN`.
  Never print it, never read a file for it.
- Pattern: node scripts in `scripts/` (`.mjs` or `.ts` run by `node`); match `scripts/agent/*.mjs` style and their
  test style.
## Files to touch
- `scripts/handover/vercel-transfer-request.mjs` (new)
- `scripts/handover/vercel-transfer-request.test.ts` (new, only for the response parsing)
## Steps
1. Read the Vercel REST API reference for the transfer request endpoint; note version and response fields in a comment
   with the docs URL.
2. Script: no token, print one-line usage to stderr and exit 1. With token, POST the request, validate the response
   (zod or a type guard, per repo convention), print only the claim URL and its expiry. Non-2xx: print status and
   Vercel's error message, exit 1.
3. Unit-test the response parsing (valid, missing code, error body) through the exported function.
## Acceptance
- `pnpm check`, `pnpm typecheck`, `pnpm test` pass.
- `env -u VERCEL_TOKEN node scripts/handover/vercel-transfer-request.mjs` exits 1 with the usage line.
- Not run against the real API (owner action in the meeting).
## Out of scope
Accepting the claim, domains, git reconnection.

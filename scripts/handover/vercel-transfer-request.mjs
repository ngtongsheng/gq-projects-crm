// Prints a claim link that moves the Vercel project into another team: whoever opens it picks the receiving team.
//
// API (checked 2026-12-10): POST https://api.vercel.com/projects/{idOrName}/transfer-request, no version prefix,
// optional `teamId` or `slug` query, JSON body required in practice (415 without one), 200 is { code }, errors are
// { error: { code, message } }. The code lasts 24 hours; the response carries no expiry, so it is counted from now.
// https://vercel.com/docs/rest-api/projects/create-project-transfer-request
import { pathToFileURL } from "node:url";

const PROJECT = "gq-projects-crm";
// The Hobby scope is a team to the API; naming it avoids depending on the token's default team.
const SCOPE = "ng-tong-shengs-projects";
const ENDPOINT = `https://api.vercel.com/projects/${PROJECT}/transfer-request?slug=${SCOPE}`;
const CODE_LIFETIME_MS = 24 * 60 * 60 * 1000;
const USAGE =
  "Usage: read -rs VERCEL_TOKEN && export VERCEL_TOKEN && node scripts/handover/vercel-transfer-request.mjs";

/**
 * The claim link in a transfer request response. Throws with the status and Vercel's message otherwise.
 * @param {number} status
 * @param {string} body
 * @returns {string}
 */
export function claimUrlFromResponse(status, body) {
  let parsed;
  try {
    parsed = JSON.parse(body);
  } catch {
    parsed = null;
  }
  if (status < 200 || status >= 300) {
    const message = parsed?.error?.message;
    throw new Error(
      `Vercel answered ${status}: ${typeof message === "string" ? message : "no error message"}`,
    );
  }
  const code = parsed?.code;
  if (typeof code !== "string" || code === "") {
    throw new Error(`Vercel answered ${status} without a transfer code.`);
  }
  return `https://vercel.com/claim-deployment?code=${encodeURIComponent(code)}`;
}

async function requestTransfer(token) {
  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: "{}",
      signal: AbortSignal.timeout(30_000),
    });
    return { status: response.status, body: await response.text() };
  } catch {
    // fetch's own message can quote the Authorization header, so it is never shown.
    throw new Error(
      "Could not send the request. Check the connection and set VERCEL_TOKEN again.",
    );
  }
}

async function main() {
  const token = process.env.VERCEL_TOKEN?.trim();
  if (!token) {
    console.error(USAGE);
    process.exitCode = 1;
    return;
  }
  try {
    const expires = new Date(Date.now() + CODE_LIFETIME_MS);
    const { status, body } = await requestTransfer(token);
    console.log(claimUrlFromResponse(status, body));
    console.log(`Expires: ${expires.toLocaleString("en-GB")} (24 hours)`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();

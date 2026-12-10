import { describe, expect, it } from "vitest";
import { claimUrlFromResponse } from "./vercel-transfer-request.mjs";

describe("claimUrlFromResponse", () => {
  it("builds the claim link from the transfer code", () => {
    expect(claimUrlFromResponse(200, '{"code":"f99c-1 a&b"}')).toBe(
      "https://vercel.com/claim-deployment?code=f99c-1%20a%26b",
    );
  });

  it("rejects a success without a code", () => {
    for (const body of ["{}", '{"code":""}', '{"code":7}', "null", "<html>"]) {
      expect(() => claimUrlFromResponse(200, body)).toThrow(
        "Vercel answered 200 without a transfer code.",
      );
    }
  });

  it("reports the status and Vercel's message on an error", () => {
    expect(() =>
      claimUrlFromResponse(
        403,
        '{"error":{"code":"forbidden","message":"Not authorized"}}',
      ),
    ).toThrow("Vercel answered 403: Not authorized");
    expect(() => claimUrlFromResponse(502, "<html>")).toThrow(
      "Vercel answered 502: no error message",
    );
  });
});

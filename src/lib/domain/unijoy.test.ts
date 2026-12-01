import { describe, expect, it } from "vitest";
import { isUnijoy, unijoyM2, unijoyRemaining, unijoyTargetFor } from "./unijoy";

describe("isUnijoy", () => {
  it("matches Unijoy however it is typed, and nothing else", () => {
    expect(isUnijoy("  UNIJOY ")).toBe(true);
    expect(isUnijoy("Unijoy Trading")).toBe(false);
    expect(isUnijoy(null)).toBe(false);
  });
});

describe("unijoyM2", () => {
  it("adds the m² of the Unijoy lines only", () => {
    expect(
      unijoyM2([
        { supplier: "Unijoy", areaM2: 100.1 },
        { supplier: "Orbis Floors", areaM2: 500 },
        { supplier: null, areaM2: 40 },
        { supplier: "unijoy", areaM2: 50.2 },
      ]),
    ).toBe(150.3);
  });
});

describe("unijoyRemaining", () => {
  it("is what is left, and nothing once the target is passed", () => {
    expect(unijoyRemaining(22097, 25000)).toBe(2903);
    expect(unijoyRemaining(26000, 25000)).toBe(0);
  });
});

describe("unijoyTargetFor", () => {
  const setting = { "2026": 25000, "2028": "lots" };

  it("reads the year's target", () => {
    expect(unijoyTargetFor(setting, 2026)).toBe(25000);
  });

  it("is null for a year with none, a bad value or a bad setting", () => {
    expect(unijoyTargetFor(setting, 2027)).toBeNull();
    expect(unijoyTargetFor(setting, 2028)).toBeNull();
    expect(unijoyTargetFor(null, 2026)).toBeNull();
  });
});

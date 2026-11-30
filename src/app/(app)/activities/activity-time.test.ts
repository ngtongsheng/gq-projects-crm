import { describe, expect, it } from "vitest";
import {
  nowToQuarterHour,
  parseMytInput,
  timeChoices,
  toMytInput,
} from "./activity-time";

describe("timeChoices", () => {
  it("offers every quarter hour of the day", () => {
    const choices = timeChoices("09:00");
    expect(choices).toHaveLength(96);
    expect(choices.slice(36, 40)).toEqual(["09:00", "09:15", "09:30", "09:45"]);
  });

  it("keeps a saved time that is between quarter hours", () => {
    const choices = timeChoices("09:07");
    expect(choices.slice(36, 39)).toEqual(["09:00", "09:07", "09:15"]);
  });
});

describe("nowToQuarterHour", () => {
  it("goes back to the last quarter hour in Malaysia time", () => {
    expect(nowToQuarterHour(new Date("2026-11-02T01:44:59Z"))).toBe(
      "2026-11-02T09:30",
    );
  });
});

describe("parseMytInput", () => {
  it("reads a typed time as Malaysia time", () => {
    expect(parseMytInput("2026-11-02T09:30")?.toISOString()).toBe(
      "2026-11-02T01:30:00.000Z",
    );
  });

  it("rejects text that is not a date and time", () => {
    expect(parseMytInput("")).toBeNull();
    expect(parseMytInput("2026-11-02")).toBeNull();
    expect(parseMytInput("2026-13-40T09:30")).toBeNull();
  });
});

describe("toMytInput", () => {
  it("shows a stored timestamp in Malaysia time", () => {
    expect(toMytInput("2026-11-02T16:30:00Z")).toBe("2026-11-03T00:30");
  });

  it("round-trips with parseMytInput", () => {
    const stored = parseMytInput("2026-11-02T09:30");
    expect(stored && toMytInput(stored)).toBe("2026-11-02T09:30");
  });
});

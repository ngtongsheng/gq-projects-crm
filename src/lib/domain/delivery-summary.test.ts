import { describe, expect, it } from "vitest";
import type { DoLine } from "./delivery-order";
import { deliverySummary } from "./delivery-summary";

const line = (fields: Partial<DoLine>): DoLine => ({
  product: "Carpet Tile",
  code: "CSC-01",
  description: null,
  batch: null,
  covers: null,
  unit: "Box",
  qty: 0,
  ...fields,
});

const job = (
  id: string,
  scheduledOn: string,
  status: "scheduled" | "postponed" = "scheduled",
) => ({
  id,
  jobType: "delivery" as const,
  status,
  scheduledOn,
  order: null,
});

describe("deliverySummary", () => {
  it("lists deliveries oldest first and leaves out other jobs", () => {
    const { trips } = deliverySummary(
      [
        job("level-2", "2026-12-10"),
        job("level-1", "2026-12-01"),
        { ...job("fitting", "2026-12-02"), jobType: "installation" },
      ],
      new Map(),
    );
    expect(trips.map((trip) => trip.jobId)).toEqual(["level-1", "level-2"]);
  });

  it("uses the DO date over the job's start date", () => {
    const { trips } = deliverySummary(
      [
        {
          ...job("a", "2026-12-01"),
          order: { runningNo: "5563", doDate: "2026-12-03", isFinal: true },
        },
      ],
      new Map(),
    );
    expect(trips[0]).toMatchObject({
      date: "2026-12-03",
      runningNo: "5563",
      isFinal: true,
    });
  });

  it("adds up each item per unit, without postponed deliveries", () => {
    const { totals, trips } = deliverySummary(
      [
        job("a", "2026-12-01"),
        job("b", "2026-12-02"),
        job("c", "2026-12-03", "postponed"),
      ],
      new Map([
        ["a", [line({ qty: 10 }), line({ qty: 2, unit: "Roll" })]],
        ["b", [line({ qty: 5 })]],
        ["c", [line({ qty: 99 })]],
      ]),
    );
    expect(totals).toEqual([
      { item: "CSC-01", unit: "Box", qty: 15 },
      { item: "CSC-01", unit: "Roll", qty: 2 },
    ]);
    expect(trips).toHaveLength(3);
  });
});

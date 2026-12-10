import { describe, expect, it } from "vitest";
import type { DoLine } from "@/lib/domain/delivery-order";
import { deliveredEarlier } from "./earlier-deliveries";

const line = (
  product: string,
  qty: number,
  extra: Partial<DoLine> = {},
): DoLine => ({
  product,
  code: null,
  description: null,
  batch: null,
  covers: null,
  unit: "m²",
  qty,
  ...extra,
});

const mofDos = [
  { jobId: "this", status: "scheduled" as const },
  { jobId: "first", status: "done" as const },
  { jobId: "second", status: "scheduled" as const },
  { jobId: "postponed", status: "postponed" as const },
];

const lines = new Map<string, DoLine[]>([
  ["this", [line("Carpet tile", 99)]],
  ["first", [line("Carpet tile", 40, { code: "CT-1" })]],
  ["second", [line("Carpet tile", 10, { code: "CT-1" }), line("Glue", 3)]],
  ["postponed", [line("Carpet tile", 500, { code: "CT-1" })]],
]);

describe("deliveredEarlier", () => {
  it("adds up what the MOF's other DOs delivered, per item", () => {
    expect(deliveredEarlier("this", mofDos, lines)).toEqual([
      { item: "CT-1", unit: "m²", qty: 50 },
      { item: "Glue", unit: "m²", qty: 3 },
    ]);
  });

  it("leaves out the DO itself and postponed deliveries", () => {
    expect(deliveredEarlier("second", mofDos, lines)).toEqual([
      { item: "Carpet tile", unit: "m²", qty: 99 },
      { item: "CT-1", unit: "m²", qty: 40 },
    ]);
  });

  it("keeps the same item in different units apart", () => {
    const mixed = new Map([
      ["first", [line("Edging", 5, { unit: "m" }), line("Edging", 2)]],
    ]);
    expect(deliveredEarlier("this", mofDos, mixed)).toEqual([
      { item: "Edging", unit: "m", qty: 5 },
      { item: "Edging", unit: "m²", qty: 2 },
    ]);
  });
});

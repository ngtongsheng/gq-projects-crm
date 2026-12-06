import type { DeliveredEarlier, DoLine } from "@/lib/domain/delivery-order";
import type { JobStatus } from "@/lib/domain/delivery-status";

/**
 * What the MOF's other DOs already delivered, per item and unit, postponed deliveries left out.
 * The same sums as the database's `delivered_to_date`, worked out from lines already loaded so a
 * page with many DOs does not ask the database once per DO.
 */
export function deliveredEarlier(
  exceptJobId: string,
  mofDos: { jobId: string; status: JobStatus }[],
  linesByJob: ReadonlyMap<string, readonly DoLine[]>,
): DeliveredEarlier[] {
  const sums = new Map<string, DeliveredEarlier>();
  for (const order of mofDos) {
    if (order.jobId === exceptJobId || order.status === "postponed") continue;
    for (const line of linesByJob.get(order.jobId) ?? []) {
      const item = line.code ?? line.description ?? line.product;
      const key = `${item}\u0000${line.unit}`;
      const sum = sums.get(key) ?? { item, unit: line.unit, qty: 0 };
      sums.set(key, { ...sum, qty: sum.qty + line.qty });
    }
  }
  return [...sums.values()].sort(
    (a, b) => a.item.localeCompare(b.item) || a.unit.localeCompare(b.unit),
  );
}

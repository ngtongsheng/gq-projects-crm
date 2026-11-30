import {
  type DeliveredEarlier,
  type DoLine,
  doItemName,
} from "./delivery-order";
import type { JobStatus, JobType } from "./delivery-status";

type SummaryJob = {
  id: string;
  jobType: JobType;
  status: JobStatus;
  scheduledOn: string;
  order: { runningNo: string; doDate: string; isFinal: boolean } | null;
};

export type DeliveryTrip = {
  jobId: string;
  /** Empty while the DO no. has not been issued. */
  runningNo: string;
  date: string;
  status: JobStatus;
  isFinal: boolean;
  lines: DoLine[];
};

/**
 * The MOF's deliveries, oldest first, and what their DOs add up to per item and unit. Items are
 * named as in the database's `delivered_to_date`, and a postponed delivery has sent nothing.
 */
export function deliverySummary(
  jobs: readonly SummaryJob[],
  linesByJob: ReadonlyMap<string, DoLine[]>,
): { trips: DeliveryTrip[]; totals: DeliveredEarlier[] } {
  const trips = jobs
    .filter((job) => job.jobType === "delivery")
    .map((job) => ({
      jobId: job.id,
      runningNo: job.order?.runningNo ?? "",
      date: job.order?.doDate || job.scheduledOn,
      status: job.status,
      isFinal: job.order?.isFinal ?? false,
      lines: linesByJob.get(job.id) ?? [],
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const totals = new Map<string, DeliveredEarlier>();
  for (const trip of trips) {
    if (trip.status === "postponed") continue;
    for (const line of trip.lines) {
      const item = doItemName(line);
      const key = JSON.stringify([item, line.unit]);
      const qty = (totals.get(key)?.qty ?? 0) + line.qty;
      totals.set(key, { item, unit: line.unit, qty });
    }
  }
  return {
    trips,
    totals: [...totals.values()].sort(
      (a, b) => a.item.localeCompare(b.item) || a.unit.localeCompare(b.unit),
    ),
  };
}

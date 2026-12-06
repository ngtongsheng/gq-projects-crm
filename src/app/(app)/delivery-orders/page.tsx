import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { canScheduleJobs, canSetNextDoNumber } from "@/lib/auth/job-role";
import { requirePage } from "@/lib/auth/require-page";
import { todayMyt } from "@/lib/format/date";
import { getT } from "@/lib/i18n/server-t";
import { loadRegister } from "../mofs/mof-data";
import { seesOnlyOwnMofs } from "../mofs/mof-filters";
import { DeliveryLog } from "./delivery-log";
import { deliveriesVisibleTo, loadDeliveryLog } from "./delivery-log-data";

export const metadata: Metadata = { title: "Delivery orders" };

export default async function DeliveryOrdersPage() {
  const me = await requirePage("do");
  const t = await getT(me.language);
  const [deliveries, register] = await Promise.all([
    loadDeliveryLog(),
    seesOnlyOwnMofs(me.jobRole) ? loadRegister() : [],
  ]);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Delivery orders"
        description="Every delivery order (DO), newest first."
      />
      <DeliveryLog
        t={t}
        rows={deliveriesVisibleTo(deliveries.rows, me, register)}
        cancelled={deliveries.cancelled}
        nextNo={deliveries.nextNo}
        today={todayMyt()}
        canSchedule={canScheduleJobs(me.jobRole)}
        canSetNextNo={canSetNextDoNumber(me.jobRole)}
      />
    </div>
  );
}

import { DataTable } from "@/components/app/data-table";
import { EmptyState } from "@/components/app/empty-state";
import { StatusBadge } from "@/components/app/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type DoLine, doItemName } from "@/lib/domain/delivery-order";
import {
  deliveryOrderNumber,
  JOB_STATUS_LABEL,
  JOB_STATUS_TONE,
} from "@/lib/domain/delivery-status";
import { deliverySummary } from "@/lib/domain/delivery-summary";
import { formatDate } from "@/lib/format/date";
import type { Translate } from "@/lib/i18n/translate";
import type { OrderedProduct } from "../../installation/do-lines-dialog";
import type { JobRow } from "../../installation/job-form";

type DeliverySummaryCardProps = {
  t: Translate;
  mofNo: string;
  jobs: JobRow[];
  doLines: Map<string, DoLine[]>;
  ordered: OrderedProduct[];
};

const lineText = (line: DoLine): string =>
  `${doItemName(line)} ${line.qty} ${line.unit}${line.covers ? ` (${line.covers})` : ""}`;

/** What the MOF ordered, what its DOs have sent so far, and each delivery in turn. */
export function DeliverySummaryCard({
  t,
  mofNo,
  jobs,
  doLines,
  ordered,
}: DeliverySummaryCardProps) {
  const { trips, totals } = deliverySummary(jobs, doLines);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">{t("Delivery summary")}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">{t("Ordered on the MOF")}</dt>
            {ordered.length === 0 && <dd>–</dd>}
            {ordered.map((item, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list that can repeat a product
              <dd key={index} className="font-medium">
                {item.product} {item.code} {item.qty} {item.unit}
              </dd>
            ))}
          </div>
          <div>
            <dt className="text-muted-foreground">{t("On DOs so far")}</dt>
            {totals.length === 0 && <dd>–</dd>}
            {totals.map((total) => (
              <dd key={`${total.item} ${total.unit}`} className="font-medium">
                {total.item} {total.qty} {total.unit}
              </dd>
            ))}
          </div>
        </dl>
        <DataTable
          rows={trips}
          getRowKey={(row) => row.jobId}
          empty={<EmptyState title={t("No deliveries yet")} />}
          columns={[
            {
              key: "number",
              header: t("DO no."),
              cell: (row) => (
                <span className="font-mono">
                  {deliveryOrderNumber(mofNo, row.runningNo) ?? t("Not issued")}
                </span>
              ),
            },
            {
              key: "date",
              header: t("DO date"),
              numeric: true,
              cell: (row) => formatDate(row.date),
            },
            {
              key: "items",
              header: t("Items"),
              cell: (row) => (
                <div className="flex flex-col whitespace-normal">
                  {row.lines.length === 0
                    ? "–"
                    : row.lines.map((line, index) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: saved lines have no id here
                        <span key={index}>{lineText(line)}</span>
                      ))}
                </div>
              ),
            },
            {
              key: "part",
              header: t("Partial / full"),
              cell: (row) => (row.isFinal ? t("Final") : t("Partial")),
            },
            {
              key: "status",
              header: t("Status"),
              cell: (row) => (
                <StatusBadge tone={JOB_STATUS_TONE[row.status]}>
                  {t(JOB_STATUS_LABEL[row.status])}
                </StatusBadge>
              ),
            },
          ]}
        />
      </CardContent>
    </Card>
  );
}

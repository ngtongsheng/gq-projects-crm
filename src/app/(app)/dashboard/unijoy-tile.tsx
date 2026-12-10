import type { Profile } from "@/lib/auth/current-profile";
import { canChangeSettings } from "@/lib/auth/job-role";
import { yearPace } from "@/lib/domain/order-rollup";
import { unijoyRemaining } from "@/lib/domain/unijoy";
import type { CalendarDate } from "@/lib/format/date";
import { formatQuantity } from "@/lib/format/quantity";
import { loadWorkCalendar } from "@/lib/work-calendar";
import { PaceBar, StatTile } from "./dashboard-parts";
import { loadUnijoyYear } from "./unijoy-data";
import { UnijoyTargetDialog } from "./unijoy-target-dialog";

/** Unijoy m² ordered this year against the yearly target. */
export async function UnijoyTile({
  me,
  today,
}: {
  me: Profile;
  today: CalendarDate;
}) {
  const [{ year, m2, target }, calendar] = await Promise.all([
    loadUnijoyYear(today),
    loadWorkCalendar("mon-fri"),
  ]);
  return (
    <StatTile
      label={`Unijoy ${year}: achieved (m²)`}
      value={formatQuantity(m2)}
      note={
        target === null
          ? "No target set for this year yet."
          : `Target ${formatQuantity(target)} m² · ${formatQuantity(unijoyRemaining(m2, target))} m² to go`
      }
    >
      {target === null ? null : (
        <PaceBar
          done={m2}
          target={target}
          pace={yearPace(today, calendar)}
          label="Unijoy orders against the yearly target"
          format={formatQuantity}
        />
      )}
      {canChangeSettings(me) ? (
        <UnijoyTargetDialog year={year} target={target} />
      ) : null}
    </StatTile>
  );
}

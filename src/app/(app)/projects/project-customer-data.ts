import { z } from "zod";
import type { Profile } from "@/lib/auth/current-profile";
import { createClient } from "@/lib/supabase/server";
import { AccountType } from "../customers/schemas";
import { canCreateProject } from "./project-access";

export type ProjectCustomer = {
  id: string;
  name: string;
  companyName: string;
  commission: { type: AccountType; passedBy: string | null };
};

const customerRows = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    account_type: AccountType,
    passed_by: z.string().nullable(),
    companies: z.object({ name: z.string() }),
    contact_owners: z.array(z.object({ profile_id: z.string() })),
  }),
);

/** The customers this person may add a project for, by company then name. */
export async function loadProjectCustomers(
  me: Pick<Profile, "id" | "jobRole">,
): Promise<ProjectCustomer[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contacts")
    .select(
      "id, name, account_type, passed_by, companies(name), contact_owners(profile_id)",
    )
    .is("archived_at", null)
    .order("name");
  if (error) throw new Error(`Could not load customers: ${error.message}`);
  return customerRows
    .parse(data)
    .filter((row) =>
      canCreateProject(
        me.jobRole,
        row.contact_owners.some((owner) => owner.profile_id === me.id),
      ),
    )
    .map((row) => ({
      id: row.id,
      name: row.name,
      companyName: row.companies.name,
      commission: { type: row.account_type, passedBy: row.passed_by },
    }))
    .sort((a, b) => a.companyName.localeCompare(b.companyName));
}

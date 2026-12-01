"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { canChangeSettings } from "@/lib/auth/job-role";
import { requireRole } from "@/lib/auth/require-role";
import { textField } from "@/lib/form/form-fields";
import { createClient } from "@/lib/supabase/server";
import { UNIJOY_SETTING } from "./unijoy-data";

const NOT_ALLOWED = "Only the MD or an admin can set the Unijoy target.";
const TRY_AGAIN = "Could not save the target. Try again.";

const targetForm = z.object({
  year: z
    .string()
    .trim()
    .regex(/^20\d{2}$/, "Key in the year, e.g. 2027."),
  target: z
    .string()
    .trim()
    .transform((text) => Number(text.replaceAll(",", "")))
    .pipe(
      z
        .number("Enter the target in m².")
        .positive("The target must be more than zero.")
        .max(100_000_000, "That target looks too big. Check it."),
    ),
});

const saved = z.record(z.string(), z.number()).catch({});

/** Sets the Unijoy target, in m², for one year; the other years' targets stay as they were. */
export async function saveUnijoyTarget(
  formData: FormData,
): Promise<{ error: string | null }> {
  const me = await requireRole("staff");
  if (!canChangeSettings(me)) return { error: NOT_ALLOWED };

  const parsed = targetForm.safeParse({
    year: textField(formData, "year"),
    target: textField(formData, "target"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the details." };
  }

  const supabase = await createClient();
  const { data, error: loadError } = await supabase
    .from("app_settings")
    .select("value")
    .eq("key", UNIJOY_SETTING)
    .maybeSingle();
  if (loadError) {
    console.error("Could not read the Unijoy target", loadError);
    return { error: TRY_AGAIN };
  }

  const value = {
    ...saved.parse(data?.value),
    [parsed.data.year]: parsed.data.target,
  };
  const { error } = await supabase
    .from("app_settings")
    .upsert([{ key: UNIJOY_SETTING, value }], { onConflict: "key" });
  if (error?.code === "42501") return { error: NOT_ALLOWED };
  if (error) {
    console.error("Could not save the Unijoy target", error);
    return { error: TRY_AGAIN };
  }

  revalidatePath("/");
  return { error: null };
}

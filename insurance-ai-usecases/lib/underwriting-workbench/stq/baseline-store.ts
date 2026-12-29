// Observed manual baselines.
//
// The shipped baseline is a guess with a label on it. This is how it stops
// being one: an underwriter times themselves doing a step by hand, the figure
// is recorded against the product line, and every later run compares against
// what was measured rather than what was assumed.
//
// Stored per line rather than per run. The point is to replace the assumption
// for that class of business, not to remember how long one submission took.

import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { BaselineStep, StqConfig } from "@/lib/underwriting-workbench/stq/types";

export interface BaselineObservation {
  step: string;
  observed_minutes: number;
  observed_by?: string | null;
  note?: string | null;
}

/**
 * The most recent observation for each step of a line. Latest wins: a team that
 * re-times a step after changing how they work means the newer figure.
 */
export async function loadObservedBaseline(productLine: string): Promise<Record<string, number>> {
  // Without a database there are no recorded observations, so the shipped
  // assumption stands — and it is labelled as one wherever it is shown.
  if (!isSupabaseConfigured()) return {};

  const { data, error } = await supabaseAdmin
    .from("uw_stq_baseline_observations")
    .select("step, observed_minutes, created_at")
    .eq("product_line", productLine)
    .order("created_at", { ascending: false });

  if (error) {
    // A missing observation table must not stop a submission being processed;
    // the run falls back to the shipped assumption, which is labelled as one.
    console.error("baseline observation lookup failed:", error.message);
    return {};
  }

  const latest: Record<string, number> = {};
  for (const row of data ?? []) {
    if (latest[row.step] == null) latest[row.step] = Number(row.observed_minutes);
  }
  return latest;
}

export async function recordObservations(productLine: string, observations: BaselineObservation[]): Promise<void> {
  const rows = observations
    .filter((o) => Number.isFinite(o.observed_minutes) && o.observed_minutes >= 0 && o.step.trim().length > 0)
    .map((o) => ({
      product_line: productLine,
      step: o.step,
      observed_minutes: o.observed_minutes,
      observed_by: o.observed_by ?? null,
      note: o.note ?? null,
    }));

  if (rows.length === 0) throw new Error("No valid observations supplied.");
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Recording an observed baseline needs a database. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local."
    );
  }

  const { error } = await supabaseAdmin.from("uw_stq_baseline_observations").insert(rows);
  if (error) throw new Error(error.message);
}

/** The line's baseline as it currently stands, with observations applied. */
export function mergeBaseline(config: StqConfig, observed: Record<string, number>): BaselineStep[] {
  return config.baselineMinutes.map((b) =>
    observed[b.step] != null
      ? { ...b, manualMinutes: observed[b.step], source: "observed" as const }
      : b
  );
}

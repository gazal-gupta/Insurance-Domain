import { NextRequest } from "next/server";
import { getStqProfile } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { loadObservedBaseline, mergeBaseline, recordObservations } from "@/lib/underwriting-workbench/stq/baseline-store";

export const dynamic = "force-dynamic";

/** The baseline currently in force for a line, assumptions and observations combined. */
export async function GET(req: NextRequest) {
  const line = req.nextUrl.searchParams.get("line") ?? "property";
  try {
    const config = await getStqProfile(line).loadConfig();
    const observed = await loadObservedBaseline(line);
    const steps = mergeBaseline(config, observed);
    return Response.json({
      line,
      steps,
      totalManualMinutes: steps.reduce((s, b) => s + b.manualMinutes, 0),
      allAssumed: steps.every((b) => b.source === "assumption"),
    });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 400 });
  }
}

/** Records an underwriter's own timings for one or more steps. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const line = String(body.line ?? "");
    if (!line) return Response.json({ error: "line is required." }, { status: 400 });

    // Rejects a line with no Submission-to-Quote configuration, so an
    // observation cannot be recorded against steps that do not exist.
    const config = await getStqProfile(line).loadConfig();
    const knownSteps = new Set(config.baselineMinutes.map((b) => b.step));

    const observations = Array.isArray(body.observations) ? body.observations : [];
    const unknown = observations.filter((o: { step: string }) => !knownSteps.has(o.step));
    if (unknown.length > 0) {
      return Response.json(
        { error: `Unknown step(s) for ${line}: ${unknown.map((o: { step: string }) => o.step).join(", ")}.` },
        { status: 400 }
      );
    }

    await recordObservations(line, observations);
    const observed = await loadObservedBaseline(line);
    const steps = mergeBaseline(config, observed);

    return Response.json({
      line,
      recorded: observations.length,
      steps,
      totalManualMinutes: steps.reduce((s, b) => s + b.manualMinutes, 0),
    });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 400 });
  }
}

import "./_load-env";

/**
 * The assurance summary's honesty contract.
 *
 *   npm run verify:assurance
 *
 * This screen exists to be read by people who did not write the pipeline and
 * have to sign it off, which makes every shortcut on it expensive. The checks
 * below are the ones that matter: a failed call must not disappear into a
 * provider mix, a demo pack must not reach a real figure, and a disagreement
 * must keep its direction — a model scoring a risk 30 points better than the
 * documents support is a different finding from one scoring it 30 worse, and
 * an unsigned average hides exactly that.
 *
 * Runs over rows built here, with no database.
 */

import { summariseAssurance, type RunRow, type AuditRow } from "../lib/underwriting-workbench/stq/assurance";
import { GET as assuranceGet } from "../app/api/underwriting-workbench/stq/assurance/route";
import { RiskDossier } from "../lib/underwriting-workbench/stq/types";

let failures = 0;

function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

/** A saved run, with only the fields this summary reads. */
function run(opts: {
  id: number;
  ref: string;
  synthetic?: boolean;
  full?: boolean;
  anchors?: Record<string, { code: number; model: number }>;
  notRun?: { step: string; reason: string }[];
  deferred?: number;
  unreadable?: number;
}): RunRow {
  const dimensionScores: Record<string, { score: number; rationale: string; cited_rules: string[]; anchor?: { source: "code"; basis: string; modelScore: number } }> = {};
  for (const [dim, v] of Object.entries(opts.anchors ?? {})) {
    dimensionScores[dim] = {
      score: v.code,
      rationale: "computed",
      cited_rules: [],
      anchor: { source: "code", basis: "arithmetic over the loss run", modelScore: v.model },
    };
  }

  const findings = [];
  if (opts.deferred) {
    findings.push({
      rule_id: "V012",
      status: "fail",
      evidence: Array.from({ length: opts.deferred }, (_, i) => ({ document: `doc-${i}.xlsx` })),
    });
  }
  if (opts.unreadable) {
    findings.push({
      rule_id: "V013",
      status: "fail",
      evidence: Array.from({ length: opts.unreadable }, (_, i) => ({ document: `scan-${i}.pdf` })),
    });
  }

  return {
    id: opts.id,
    submission_ref: opts.ref,
    is_synthetic: opts.synthetic ?? false,
    dossier: {
      completeness: opts.full === false ? "deterministic_only" : "full",
      stepsNotRun: opts.notRun ?? [],
      validation: { findings },
      appetite: { dimensionScores },
    } as unknown as RiskDossier,
  };
}

function call(stq_run_id: number, provider: string | null, model: string | null, durationMs = 1000, tokens = 500): AuditRow {
  return { stq_run_id, agent_name: "appetite", provider, model, duration_ms: durationMs, tokens };
}

async function main(): Promise<void> {
  console.log("\n=== A call nobody answered is not a provider ===");
  {
    const set = summariseAssurance(
      [run({ id: 1, ref: "SUB-1" })],
      [call(1, "gemini", "gemini-2.0-flash"), call(1, null, null), call(1, null, null)]
    );
    check("a served call is attributed to the provider that served it",
      set.providers.length === 1 && set.providers[0].provider === "gemini", JSON.stringify(set.providers));
    check("the calls nothing answered are counted separately", set.unanswered === 2, `${set.unanswered}`);
    // The failure this prevents: three calls, one answered, reported as
    // "gemini: 3 calls" or as "unknown provider: 2", either of which reads as
    // a working chain.
    check("a failed call is never folded into a provider row",
      set.providers.every((p) => p.provider !== "unknown" && p.provider !== "null"));
    check("token and timing figures come only from calls that happened",
      set.providers[0].tokens === 500 && set.providers[0].avgDurationMs === 1000);
  }

  console.log("\n=== Disagreement keeps its direction ===");
  {
    // Code scored 90 where the model said 40: the model was harsher than the
    // documents support. The opposite case is a different finding and must not
    // average away against it.
    const harsh = summariseAssurance([run({ id: 1, ref: "SUB-1", anchors: { loss_history: { code: 90, model: 40 } } })], []);
    const lenient = summariseAssurance([run({ id: 2, ref: "SUB-2", anchors: { loss_history: { code: 40, model: 90 } } })], []);
    check("the model scoring worse than the documents shows a positive gap", harsh.disagreements[0].avgGap === 50, `${harsh.disagreements[0].avgGap}`);
    check("the model scoring better than the documents shows a negative gap", lenient.disagreements[0].avgGap === -50, `${lenient.disagreements[0].avgGap}`);

    const both = summariseAssurance(
      [
        run({ id: 1, ref: "SUB-1", anchors: { loss_history: { code: 90, model: 40 } } }),
        run({ id: 2, ref: "SUB-2", anchors: { loss_history: { code: 40, model: 90 } } }),
      ],
      []
    );
    check("two comparisons are both counted", both.disagreements[0].comparisons === 2);
    check("both wide gaps are counted, whichever way they point", both.disagreements[0].wideGaps === 2, `${both.disagreements[0].wideGaps}`);
    check("the widest disagreement names the run it came from",
      both.disagreements[0].widest != null && /SUB-/.test(both.disagreements[0].widest.submissionRef));

    const unanchored = summariseAssurance(
      [{ ...run({ id: 3, ref: "SUB-3" }), dossier: { completeness: "full", stepsNotRun: [], validation: { findings: [] }, appetite: { dimensionScores: { construction_risk: { score: 70, rationale: "", cited_rules: [] } } } } as unknown as RiskDossier }],
      []
    );
    // A dimension the model alone scored was never overruled, so there is
    // nothing to compare and reporting a zero gap would claim agreement.
    check("a dimension code never scored is not reported as agreement", unanchored.disagreements.length === 0);
  }

  console.log("\n=== Degradation is reported with its reason ===");
  {
    const set = summariseAssurance(
      [
        run({ id: 1, ref: "SUB-1", full: false, notRun: [{ step: "appetite_and_pricing", reason: "Cannot reach a language model." }] }),
        run({ id: 2, ref: "SUB-2", full: false, notRun: [{ step: "appetite_and_pricing", reason: "Cannot reach a language model." }] }),
        run({ id: 3, ref: "SUB-3" }),
      ],
      []
    );
    check("a skipped step is counted across runs", set.degradations[0].runs === 2, `${set.degradations[0].runs}`);
    check("the reason travels with it", /language model/.test(set.degradations[0].reasons[0] ?? ""));
    check("complete and partial dossiers are counted apart",
      set.fullDossiers === 1 && set.partialDossiers === 2, `${set.fullDossiers}/${set.partialDossiers}`);
  }

  console.log("\n=== Documents nothing was relied on ===");
  {
    const set = summariseAssurance([run({ id: 1, ref: "SUB-1", deferred: 2, unreadable: 1 })], []);
    check("deferred documents are counted", set.deferredDocuments === 2, `${set.deferredDocuments}`);
    check("unreadable documents are counted separately", set.unreadableDocuments === 1, `${set.unreadableDocuments}`);
  }

  console.log("\n=== With no database ===");
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    console.log("SKIP  needs an unconfigured database to assert the honest empty");
  } else {
    const res = await assuranceGet();
    const body = (await res.json()) as { databaseConfigured: boolean; real: { runs: number }; unavailable?: string };
    check("the screen says there is nothing to assure", body.databaseConfigured === false);
    check("no figure is invented to fill it", body.real.runs === 0);
    check("the reason is stated", (body.unavailable ?? "").length > 30, body.unavailable ?? "none");
  }

  console.log(`\n${failures === 0 ? "Assurance reports what happened, and separates what did not." : `${failures} check(s) FAILED.`}`);
  process.exit(failures === 0 ? 0 : 1);
}

void main();

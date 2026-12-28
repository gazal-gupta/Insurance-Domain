/**
 * UC5 Phase 10 gate — the gold set, and the two guardrails.
 *
 *   npm run gold-test:uc5
 *
 * Runs the deterministic engine against every authored case, compares what it
 * found with what the case says should be there, and reports precision and
 * recall — with the basis stated on screen, because every case here is
 * authored and a figure derived from authored data is not a measurement.
 *
 * It also proves the guardrails fire, using findings deliberately corrupted in
 * ways the engine cannot produce on its own: a citation pointing at a value the
 * cell does not hold, a breach citing the wrong clause, and a breach citing a
 * clause that does not contain the limit it is said to impose.
 */

import fs from "node:fs";
import path from "node:path";
import type { BinderTerm, Finding } from "../lib/bordereaux-workbench/binders/types";
import { loadBinder, UK_PROPERTY_SME } from "../lib/bordereaux-workbench/binders/uk_property_sme";
import { runDeterministicPipeline } from "../lib/bordereaux-workbench/agents/deterministic-pipeline";
import { verifyCitations } from "../lib/bordereaux-workbench/verify/verify-citation";
import { verifySupport, codeFlags } from "../lib/bordereaux-workbench/verify/verify-support";
import type { Invoke } from "../lib/bordereaux-workbench/llm";

const checks: { label: string; ok: boolean; detail: string }[] = [];
const record = (label: string, ok: boolean, detail = "") => {
  checks.push({ label, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
};

const DEMO = path.join("data", "bordereaux-workbench", "demo", "uk_property_sme");
const GOLD = path.join("data", "bordereaux-workbench", "gold", "uk_property_sme.json");

interface GoldCase {
  id: string;
  label: string;
  riskFile: string;
  claimsFile: string | null;
  expectedDecision: string;
  expectedFindings: { ruleId: string; count: number; severity: string; why: string }[];
  mustNotFind?: { ruleId: string; why: string }[];
  mustFindNothing?: boolean;
}

async function main() {
  const gold: { source: string; note: string; cases: GoldCase[] } = JSON.parse(fs.readFileSync(GOLD, "utf8"));
  const { terms, blocked } = await loadBinder();

  record("the gold set declares itself authored", gold.source === "seed", `source="${gold.source}"`);

  let truePositives = 0;
  let falsePositives = 0;
  let falseNegatives = 0;

  for (const c of gold.cases) {
    console.log(`\n=== ${c.label} ===`);

    const run = runDeterministicPipeline({
      riskFilePath: path.join(DEMO, c.riskFile),
      claimsFilePath: c.claimsFile ? path.join(DEMO, c.claimsFile) : undefined,
      terms,
      blockedTerms: blocked,
      additionalMandatoryFields: UK_PROPERTY_SME.additionalMandatoryFields,
    });

    const counts = new Map<string, number>();
    for (const f of run.findings) counts.set(f.rule_id ?? "?", (counts.get(f.rule_id ?? "?") ?? 0) + 1);

    if (c.mustFindNothing) {
      record(
        `${c.id}: produces zero findings`,
        run.findings.length === 0,
        run.findings.length === 0
          ? "silent, as the false-positive control must be"
          : run.findings.map((f) => `${f.rule_id}: ${f.message.slice(0, 60)}`).join(" | ")
      );
      // Every finding on a clean file is a false positive, and each one is
      // counted individually rather than as a single failed case.
      falsePositives += run.findings.length;
    }

    for (const e of c.expectedFindings) {
      const found = counts.get(e.ruleId) ?? 0;
      const ok = found === e.count;
      record(`${c.id}: ${e.ruleId} × ${e.count}`, ok, ok ? e.why : `found ${found} — ${e.why}`);
      truePositives += Math.min(found, e.count);
      if (found > e.count) falsePositives += found - e.count;
      if (found < e.count) falseNegatives += e.count - found;
      counts.delete(e.ruleId);
    }

    for (const n of c.mustNotFind ?? []) {
      const found = counts.get(n.ruleId) ?? 0;
      record(`${c.id}: no ${n.ruleId}`, found === 0, found === 0 ? n.why : `fired ${found} time(s) — ${n.why}`);
      falsePositives += found;
      counts.delete(n.ruleId);
    }

    // Anything left is a rule the gold set does not describe. Not a failure —
    // the engine gains rules — but it must be surfaced, because an undescribed
    // finding is one nobody has decided is correct.
    const undescribed = Array.from(counts.entries()).filter(([, n]) => n > 0);
    if (undescribed.length > 0) {
      console.log(
        `  note: ${undescribed.map(([r, n]) => `${r}×${n}`).join(", ")} fired but are not described in the gold set`
      );
    }

    record(
      `${c.id}: decision is "${c.expectedDecision}"`,
      run.decision === c.expectedDecision,
      run.decision
    );
    record(
      `${c.id}: every citation verifies against the file`,
      run.citationChecks.every((k) => k.verdict === "verified"),
      run.citationChecks.filter((k) => k.verdict === "blocked").map((k) => k.reason).join("; ") || "all verified"
    );
  }

  // -- Precision and recall, with the basis stated --------------------------

  const precision = truePositives + falsePositives === 0 ? 1 : truePositives / (truePositives + falsePositives);
  const recall = truePositives + falseNegatives === 0 ? 1 : truePositives / (truePositives + falseNegatives);
  console.log(
    `\nPrecision ${(precision * 100).toFixed(1)}%  Recall ${(recall * 100).toFixed(1)}%  ` +
      `(TP ${truePositives}, FP ${falsePositives}, FN ${falseNegatives})`
  );
  console.log(
    "Basis: every case in this gold set is AUTHORED against synthetic fixtures. These figures " +
      "measure whether the engine still does what it did yesterday. They are not evidence of " +
      "accuracy on real coverholder files and must never be reported as if they were."
  );
  record("precision is 100% on the authored set", precision === 1, `${(precision * 100).toFixed(1)}%`);
  record("recall is 100% on the authored set", recall === 1, `${(recall * 100).toFixed(1)}%`);

  // -- Guardrail 1: a citation the file does not support --------------------

  console.log("\n=== Guardrails ===");
  const base = runDeterministicPipeline({
    riskFilePath: path.join(DEMO, "ugly-june-2026.xlsx"),
    terms,
    additionalMandatoryFields: UK_PROPERTY_SME.additionalMandatoryFields,
  });

  const real = base.findings.find((f) => f.rule_id === "BC-SUM-INSURED")!;
  const tampered: Finding = { ...real, cell: { ...real.cell!, raw_value: "£2,000,000.00" } };
  const c1 = verifyCitations([tampered], base.table, base.profile.sheet);
  record(
    "guardrail 1 blocks a finding citing a value the cell does not hold",
    c1.blocked === 1 && c1.findings.length === 0,
    c1.checks[0]?.reason ?? "not blocked"
  );

  const movedRow: Finding = { ...real, cell: { ...real.cell!, row: 9999 } };
  record(
    "guardrail 1 blocks a finding citing a row that is not in the file",
    verifyCitations([movedRow], base.table, base.profile.sheet).blocked === 1
  );
  record(
    "guardrail 1 leaves a file-scoped finding alone",
    verifyCitations(
      base.findings.filter((f) => f.scope === "file"),
      base.table,
      base.profile.sheet
    ).blocked === 0
  );

  // -- Guardrail 2: the clause does not impose what the finding alleges -----

  const siTerm = terms.find((t) => t.kind === "sum_insured_max")!;
  const dedTerm = terms.find((t) => t.kind === "deductible_min")!;

  const wrongClause: Finding = { ...real, binder_term_id: dedTerm.id };
  record(
    "code layer flags a breach citing the wrong kind of clause",
    codeFlags(wrongClause, dedTerm).some((f) => /must cite/.test(f)),
    codeFlags(wrongClause, dedTerm).join("; ")
  );

  const inventedLimit: BinderTerm = { ...siTerm, value_number: 2_000_000, value: 2_000_000 };
  record(
    "code layer flags a clause that does not contain the limit it is said to impose",
    codeFlags(real, inventedLimit).some((f) => /does not contain the limit/.test(f)),
    codeFlags(real, inventedLimit).join("; ")
  );

  const unverified: BinderTerm = { ...siTerm, verified: false };
  record(
    "code layer flags a breach citing an unverified term",
    codeFlags(real, unverified).some((f) => /never verified/.test(f))
  );

  record("code layer passes a sound breach", codeFlags(real, siTerm).length === 0, codeFlags(real, siTerm).join("; "));

  // The judge, scripted so the combination rules are exercised rather than a
  // model's mood.
  const judgeSays = (verdict: string): Invoke => async () => ({
    text: JSON.stringify({ verdicts: base.findings.filter((f) => f.binder_term_id).map((f) => ({ id: f.id, verdict, reason: "scripted" })) }),
    totalTokens: 10,
    provider: "scripted",
    model: "scripted",
    attempts: 1,
  });

  const corroborated = await verifySupport(
    [wrongClause],
    terms.map((t) => (t.id === dedTerm.id ? t : t)),
    { invoke: async () => ({ text: JSON.stringify({ verdicts: [{ id: wrongClause.id, verdict: "not_supported", reason: "scripted" }] }), totalTokens: 10, provider: "scripted", model: "scripted", attempts: 1 }) }
  );
  record(
    "judge not_supported AND a code flag blocks the finding",
    corroborated.blocked === 1 && corroborated.findings.length === 0,
    corroborated.checks[0]?.reason?.slice(0, 90) ?? ""
  );

  const uncorroborated = await verifySupport([real], terms, {
    invoke: async () => ({ text: JSON.stringify({ verdicts: [{ id: real.id, verdict: "not_supported", reason: "scripted" }] }), totalTokens: 10, provider: "scripted", model: "scripted", attempts: 1 }),
  });
  record(
    "an uncorroborated judge verdict downgrades but never blocks",
    uncorroborated.blocked === 0 && uncorroborated.weak === 1 && uncorroborated.findings[0].support === "weak",
    uncorroborated.checks[0]?.reason?.slice(0, 100) ?? ""
  );

  const supported = await verifySupport([real], terms, { invoke: judgeSays("supported") });
  record(
    "a sound breach with a supporting judge stays verified",
    supported.blocked === 0 && supported.weak === 0 && supported.findings[0].support === "verified"
  );

  const judgeDown = await verifySupport([real], terms, {
    invoke: async () => {
      throw new Error("judge unavailable");
    },
  });
  record(
    "a guardrail that could not run never deletes evidence",
    judgeDown.blocked === 0 && judgeDown.findings.length === 1,
    judgeDown.checks[0]?.reason ?? ""
  );
  record(
    "and it says it did not run rather than reporting a pass",
    /did not run/.test(judgeDown.checks[0]?.reason ?? ""),
    judgeDown.checks[0]?.judge ?? ""
  );

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
  if (failed.length) {
    console.log("Failed:", failed.map((f) => f.label).join(", "));
    process.exit(1);
  }
  console.log("UC5 Phase 10 gate: the gold set and both guardrails hold.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

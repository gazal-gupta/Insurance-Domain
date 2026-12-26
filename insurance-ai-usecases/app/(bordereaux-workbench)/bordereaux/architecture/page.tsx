import { AppHeader } from "@/components/bordereaux-workbench/panels/app-header";
import { AGENTS } from "@/lib/bordereaux-workbench/agents/registry";
import { Cpu, ShieldCheck, Sparkles } from "lucide-react";

// The architecture page exists so a reader can answer one question without
// reading the code: for any step, was a model involved, and why or why not.

export const metadata = { title: "Architecture — Bordereaux Workbench (UC5)" };

const RULES = [
  {
    title: "Rows never go to a model",
    body: "A bordereau is 5,000–50,000 rows. The only agent that sees the file's contents at all is the column mapper, and it sees the header row plus about five sample values per column. Every row-level judgement is code. That follows from the governing rule, and it is also what makes one file cost a handful of model calls regardless of row count.",
  },
  {
    title: "A citation is a cell coordinate, not a quote",
    body: "Every finding carries its sheet, row, column and the value the cell displayed before any parsing. Code re-reads that cell and confirms the value before the finding is shown. A finding whose cell does not hold the cited value is blocked, not caveated.",
  },
  {
    title: "The binder is ground truth, and must be re-checkable",
    body: "Binder terms are extracted from the agreement by a model, then each one's clause quote is located in the source PDF by code. A term whose quote cannot be found is blocked and never drives a breach. Page numbers come from where the text was located, never from the model.",
  },
];

export default function ArchitecturePage() {
  const deterministic = AGENTS.filter((a) => a.kind === "deterministic");

  return (
    <main className="min-h-screen bg-slate-50">
      <AppHeader active="architecture" />
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">How this workbench works</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Ten agents and two guardrails. {deterministic.length} of the ten make no model call at all —
          not because a model could not attempt them, but because their answers must be reproducible,
          defensible at audit, and identical on every re-run of the same file.
        </p>

        <p className="mt-4 rounded-lg border border-violet-200 bg-violet-50 p-3 text-sm font-medium text-violet-900">
          The governing rule: a decision that must be reproducible, or that a model could fabricate,
          does not go to a model.
        </p>

        <h2 className="mt-8 text-sm font-semibold text-slate-900">The three rules specific to bordereaux</h2>
        <div className="mt-3 space-y-3">
          {RULES.map((r) => (
            <section key={r.title} className="rounded-xl border bg-white p-4">
              <h3 className="text-sm font-semibold text-slate-900">{r.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">{r.body}</p>
            </section>
          ))}
        </div>

        <h2 className="mt-8 text-sm font-semibold text-slate-900">The agents</h2>
        <ol className="mt-3 space-y-2">
          {AGENTS.map((a) => (
            <li key={a.name} className="rounded-xl border bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  {a.order}. {a.label}
                </h3>
                <span
                  className={
                    a.kind === "deterministic"
                      ? "inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700"
                      : a.kind === "hybrid"
                        ? "inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-900"
                        : "inline-flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-medium text-violet-900"
                  }
                >
                  {a.kind === "deterministic" ? <Cpu className="size-3" aria-hidden /> : <Sparkles className="size-3" aria-hidden />}
                  {a.kind === "deterministic" ? "code" : a.kind === "hybrid" ? "code + model" : "model"}
                </span>
              </div>
              {a.whyNotAModel && (
                <p className="mt-1.5 flex gap-1.5 text-xs leading-relaxed text-slate-700">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-600" aria-hidden />
                  {a.whyNotAModel}
                </p>
              )}
              <p className="mt-1.5 text-[11px] text-slate-500">
                Output stored in <span className="font-mono">{a.outputStoredIn}</span>
              </p>
            </li>
          ))}
        </ol>

        <h2 className="mt-8 text-sm font-semibold text-slate-900">The two guardrails</h2>
        <div className="mt-3 space-y-3">
          <section className="rounded-xl border bg-white p-4">
            <h3 className="text-sm font-semibold text-slate-900">1 — Is the cited value real?</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              The cited cell is re-read and its displayed value compared, as displayed rather than as
              parsed. In normal operation this blocks nothing, which is the point: it is the check that
              notices when normalisation or a refactor starts rewriting values underneath the citations.
            </p>
          </section>
          <section className="rounded-xl border bg-white p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              2 — Does the cited clause impose what the finding alleges?
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              A breach can cite a real clause, on the right page, verbatim, and still be wrong: the
              clause says GBP 5,000,000 and the finding alleges GBP 2,000,000, or a sum-insured breach
              points at the deductible clause. Guardrail 1 passes all of that. A code layer checks the
              rule cites the right kind of term, that the clause contains the limit it is said to
              impose, and that the direction agrees. An isolated judge sees only the claim and the
              clause — no row, no rule, no term kind.
            </p>
            <p className="mt-2 rounded-md bg-slate-50 p-2.5 text-xs leading-relaxed text-slate-700">
              <strong>Withholding requires corroboration.</strong> A finding is blocked only when the
              code layer and the judge agree. A judge verdict on its own downgrades a finding to weak
              and never suppresses it: the judge is a model, and an uncorroborated verdict hiding a
              correct breach is just a new way to be wrong. A guardrail that could not run never
              deletes evidence — the finding stands, marked as not re-checked.
            </p>
          </section>
        </div>

        <h2 className="mt-8 text-sm font-semibold text-slate-900">What is real and what is not</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-sm">
            <tbody>
              {[
                ["Real", "Lloyd's Coverholder Reporting Standards v5.2 field dictionary, parsed from the published User Guide (291 fields with page provenance); the UK Sanctions List (the single UK list since 28 January 2026), fetched on demand and refused if its copy is old or is not from the authority's published list; UK and Irish premium-tax rates."],
                ["Synthetic", "The binder schedule, the bordereaux and the coverholder history. No client binder wording or real coverholder data is used anywhere."],
                ["Stub", "Four of six binder programmes are configuration stubs."],
                ["Not built", "Live submission to DDM or DA SATS — there is no sandbox. This workbench validates before submission, which is the useful half."],
              ].map(([k, v]) => (
                <tr key={k} className="border-b align-top last:border-0">
                  <th className="w-28 py-2 pr-3 text-left text-xs font-semibold text-slate-900">{k}</th>
                  <td className="py-2 text-xs leading-relaxed text-slate-700">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

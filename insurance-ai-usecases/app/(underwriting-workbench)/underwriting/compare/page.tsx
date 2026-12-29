"use client";

import { useEffect, useState } from "react";
import { AiThinking } from "@/components/workbench/ai-thinking";
import { Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { DecisionChip } from "@/components/underwriting-workbench/panels/status";

interface SubmissionSummary {
  id: number;
  created_at: string;
  product_line: string;
  applicant_name: string | null;
  industry: string | null;
  appetite_decision: string;
  composite_score: number;
  suggested_premium_expected: number;
  prior_submission_id: number | null;
}

interface DimensionScore {
  score: number;
  rationale: string;
  cited_rules: string[];
}

interface SubmissionDetail extends SubmissionSummary {
  dimension_scores: Record<string, DimensionScore>;
  decision_rationale: string;
}

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function DeltaBadge({ delta, higherIsBetter = true }: { delta: number; higherIsBetter?: boolean }) {
  if (delta === 0) return <span className="text-xs text-wb-ink-muted">no change</span>;
  const good = higherIsBetter ? delta > 0 : delta < 0;
  return (
    <span className={good ? "text-xs font-semibold text-wb-good" : "text-xs font-semibold text-wb-alert"}>
      {delta > 0 ? "+" : ""}
      {delta}
    </span>
  );
}

function SubmissionPicker({
  label,
  submissions,
  value,
  onChange,
}: {
  label: string;
  submissions: SubmissionSummary[];
  value: number | null;
  onChange: (id: number | null) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-wb-ink-muted">{label}</label>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
        className="w-full rounded-md border bg-wb-canvas p-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="">Select a submission…</option>
        {submissions.map((s) => (
          <option key={s.id} value={s.id}>
            {s.applicant_name ?? `#${s.id}`} — {s.product_line} — {fmtDate(s.created_at)} — {s.appetite_decision}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function ComparePage() {
  const [submissions, setSubmissions] = useState<SubmissionSummary[]>([]);
  const [priorId, setPriorId] = useState<number | null>(null);
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [prior, setPrior] = useState<SubmissionDetail | null>(null);
  const [current, setCurrent] = useState<SubmissionDetail | null>(null);
  const [linking, setLinking] = useState(false);
  const [linkMessage, setLinkMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/underwriting-workbench/submissions")
      .then((r) => r.json())
      .then((d) => setSubmissions(d.submissions ?? []));
  }, []);

  useEffect(() => {
    if (!priorId) return setPrior(null);
    fetch(`/api/underwriting-workbench/submissions/${priorId}`)
      .then((r) => r.json())
      .then((d) => setPrior(d.submission));
  }, [priorId]);

  useEffect(() => {
    if (!currentId) return setCurrent(null);
    fetch(`/api/underwriting-workbench/submissions/${currentId}`)
      .then((r) => r.json())
      .then((d) => setCurrent(d.submission));
  }, [currentId]);

  async function linkAsRenewal() {
    if (!prior || !current || linking) return;
    setLinking(true);
    setLinkMessage(null);
    try {
      const res = await fetch(`/api/underwriting-workbench/submissions/${current.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prior_submission_id: prior.id }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setCurrent(json.submission);
      setLinkMessage("Linked — this submission now records its prior-year renewal.");
    } catch (e) {
      setLinkMessage(`Failed: ${String(e)}`);
    } finally {
      setLinking(false);
    }
  }

  const dimensionKeys = Array.from(
    new Set([
      ...Object.keys(prior?.dimension_scores ?? {}),
      ...Object.keys(current?.dimension_scores ?? {}),
    ])
  );

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Operations", "Comparison"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="compare"
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <h1 className="text-[26px] font-semibold tracking-tight">Comparison</h1>
          <p className="text-sm text-wb-ink-muted">
            Pick any two processed submissions — or a company&apos;s prior-year submission vs. this year&apos;s — to see dimension scores, decision, and premium side by side.
          </p>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <SubmissionPicker label="Prior submission" submissions={submissions} value={priorId} onChange={setPriorId} />
          <SubmissionPicker label="Current submission" submissions={submissions} value={currentId} onChange={setCurrentId} />
        </div>

        {!prior && !current && (
          <div className="flex h-48 items-center justify-center rounded-xl border border-dashed text-sm text-wb-ink-muted">
            Select two submissions to compare.
          </div>
        )}

        {prior && current && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-wb-surface p-4">
              <p className="text-sm text-wb-ink-muted">
                {current.prior_submission_id === prior.id
                  ? "This current submission is already linked to the selected prior submission."
                  : "Not yet linked as a renewal pair."}
              </p>
              <Button size="sm" onClick={linkAsRenewal} disabled={linking || current.prior_submission_id === prior.id}>
                {linking ? <AiThinking className="size-4" /> : <Link2 className="size-4" aria-hidden />}
                Link current as renewal of prior
              </Button>
            </div>
            {linkMessage && <p className="text-xs text-wb-ink-muted">{linkMessage}</p>}

            <div className="overflow-x-auto rounded-xl border bg-wb-surface">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-wb-ink-muted">
                    <th className="p-3 font-medium"></th>
                    <th className="p-3 font-medium">{prior.applicant_name} ({fmtDate(prior.created_at)})</th>
                    <th className="p-3 font-medium">{current.applicant_name} ({fmtDate(current.created_at)})</th>
                    <th className="p-3 font-medium">Delta</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-3 font-medium">Appetite decision</td>
                    <td className="p-3"><DecisionChip decision={prior.appetite_decision as "Accept" | "Refer" | "Decline"} /></td>
                    <td className="p-3"><DecisionChip decision={current.appetite_decision as "Accept" | "Refer" | "Decline"} /></td>
                    <td className="p-3"></td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-medium">Composite score</td>
                    <td className="p-3 tabular-nums">{prior.composite_score}</td>
                    <td className="p-3 tabular-nums">{current.composite_score}</td>
                    <td className="p-3"><DeltaBadge delta={current.composite_score - prior.composite_score} /></td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-medium">Suggested premium</td>
                    <td className="p-3 tabular-nums">{usd(prior.suggested_premium_expected)}</td>
                    <td className="p-3 tabular-nums">{usd(current.suggested_premium_expected)}</td>
                    <td className="p-3">
                      <DeltaBadge
                        delta={current.suggested_premium_expected - prior.suggested_premium_expected}
                        higherIsBetter={false}
                      />
                    </td>
                  </tr>
                  {dimensionKeys.map((key) => (
                    <tr key={key} className="border-b last:border-0">
                      <td className="p-3 font-medium">{key.replace(/_/g, " ")}</td>
                      <td className="p-3 tabular-nums">{prior.dimension_scores[key]?.score ?? "—"}</td>
                      <td className="p-3 tabular-nums">{current.dimension_scores[key]?.score ?? "—"}</td>
                      <td className="p-3">
                        {prior.dimension_scores[key] && current.dimension_scores[key] ? (
                          <DeltaBadge delta={current.dimension_scores[key].score - prior.dimension_scores[key].score} />
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </WorkbenchShell>
  );
}

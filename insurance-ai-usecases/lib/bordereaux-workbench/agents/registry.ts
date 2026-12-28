// The agent roster, and — more importantly — which agents make no model call.
//
// Deterministic agents write no audit row, because there is nothing to audit:
// the same input always produces the same output, and the logic is readable.
// But an audit page that simply omits them leaves a reader unable to tell a
// deterministic step from one that was skipped. So they are listed here with
// where their output is stored, and the audit page renders them from this.

export type AgentKind = "llm" | "deterministic" | "hybrid";

export interface AgentDescriptor {
  /** Matches dab_audit_log.agent_name for LLM agents. */
  name: string;
  order: number;
  label: string;
  kind: AgentKind;
  /** Where a reader finds this agent's output when there is no audit row. */
  outputStoredIn: string;
  /** For deterministic agents: why this is not a model call. */
  whyNotAModel?: string;
}

export const AGENTS: AgentDescriptor[] = [
  {
    name: "agent1_binder_terms",
    order: 1,
    label: "Binder Terms Extractor",
    kind: "llm",
    outputStoredIn: "dab_binders, dab_binder_terms",
  },
  {
    name: "agent2_profiler",
    order: 2,
    label: "File Profiler",
    kind: "deterministic",
    outputStoredIn: "dab_files (sheet, header row, basis, currencies, hidden columns)",
    whyNotAModel:
      "Structure detection has one right answer and it is checkable. Where the header row is, is not a judgement.",
  },
  {
    name: "agent3_column_mapper",
    order: 3,
    label: "Column Mapper",
    kind: "llm",
    outputStoredIn: "dab_column_mappings",
  },
  {
    name: "agent4_row_validator",
    order: 4,
    label: "Row Validator",
    kind: "deterministic",
    outputStoredIn: "dab_findings (type = data_quality)",
    whyNotAModel:
      "Validation against a published standard. A model that mostly applies a format rule produces a file that mostly passes DDM, which is the same as failing.",
  },
  {
    name: "agent5_binder_compliance",
    order: 5,
    label: "Binder Compliance / Breach Detector",
    kind: "deterministic",
    outputStoredIn: "dab_findings (type = binder_breach, joined to dab_binder_terms)",
    whyNotAModel:
      "A breach allegation against a coverholder must be reproducible, defensible at audit, identical on every re-run, and carries a contractual consequence. A model could invent a limit, a territory or a clause.",
  },
  {
    name: "agent6_accumulation",
    order: 6,
    label: "Aggregate & Accumulation",
    kind: "deterministic",
    outputStoredIn: "dab_findings (type = accumulation)",
    whyNotAModel: "Arithmetic. Aggregate erosion against a binder cap is not a judgement.",
  },
  {
    name: "agent7_screening",
    order: 7,
    label: "Sanctions & Tax Screening",
    kind: "deterministic",
    outputStoredIn: "dab_findings (type = sanctions, tax)",
    whyNotAModel:
      "Never generates a designation or a tax rate — both come from a reference corpus, so a match cannot be invented. Same reasoning as UC4's evidence retrieval.",
  },
  {
    name: "agent8_reconciliation",
    order: 8,
    label: "Claims↔Risk Reconciliation & Leakage",
    kind: "deterministic",
    outputStoredIn: "dab_findings (type = reconciliation)",
    whyNotAModel:
      "Set reconciliation between two files. A claim with no matching risk is a factual absence, not a judgement, and the answer must not change between runs of the same pair of files.",
  },
  {
    name: "agent9_coverholder",
    order: 9,
    label: "Coverholder Performance & Outcomes",
    kind: "hybrid",
    outputStoredIn: "dab_files (metrics) + audit row for the interpretation",
    whyNotAModel:
      "Loss ratio, timeliness and outcome metrics are computed in code; the model may only interpret them, so any claim it makes can be checked against the numbers beside it.",
  },
  {
    name: "agent10_audit_pack",
    order: 10,
    label: "Audit Pack Drafter",
    kind: "llm",
    outputStoredIn: "audit row + generated document",
  },
  {
    name: "copilot",
    order: 11,
    label: "Bordereaux Copilot",
    kind: "hybrid",
    outputStoredIn: "dab_chat_messages",
    whyNotAModel:
      "Answers from the validated dataset the deterministic agents produced; it queries their output rather than re-deriving it.",
  },
];

export const LLM_AGENTS = AGENTS.filter((a) => a.kind !== "deterministic");
export const DETERMINISTIC_AGENTS = AGENTS.filter((a) => a.kind === "deterministic");

export function getAgent(name: string): AgentDescriptor | undefined {
  return AGENTS.find((a) => a.name === name);
}

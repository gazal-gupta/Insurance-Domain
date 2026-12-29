// The document types a line may list as required. Client-safe: config-store.ts
// pulls in the database client, so the screen reads this list from here.
export const DOCUMENT_KINDS = ["loss_run", "sov_schedule", "acord_form", "survey_report", "financial_statement", "narrative", "mrc_slip", "cargo_declaration"] as const;

/** How each kind reads to a person, broker or underwriter. */
export const DOCUMENT_KIND_LABEL: Record<string, string> = {
  loss_run: "loss run / claims history",
  sov_schedule: "schedule of values",
  acord_form: "proposal form",
  survey_report: "risk survey report",
  financial_statement: "financial statements",
  narrative: "covering note or correspondence",
  mrc_slip: "market reform contract (slip)",
  cargo_declaration: "cargo declaration (transits and sendings)",
  sprinkler_certificate: "sprinkler inspection certificate",
  policy_schedule: "current policy schedule",
  draft_slip: "draft slip",
  flood_screening: "flood screening report",
  attachment_index: "attachment index",
  unknown: "other document",
};

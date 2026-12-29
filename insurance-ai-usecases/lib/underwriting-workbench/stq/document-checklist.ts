// What a line requires, against what intake actually classified.
//
// One function, two callers: the deep pipeline's validation step
// (validation.ts, after the whole submission has been parsed into a
// StqContext) and the intake-time checklist (intake-checklist.ts, run the
// moment files are classified — before exposure, loss, triage or any model
// call). Both need to agree on what "missing" means, so this is the one
// place that decides it rather than two copies that can drift.
//
// No model is called. `requiredDocuments` is read from the line's own JSON
// config; `documents` is whatever `ingestSubmission()` already classified by
// kind. A document present but misclassified reads as missing here — the
// same false-positive-over-false-negative bias `scanned.ts` documents for
// its own threshold, because a critical gap raised in error costs an
// underwriter a glance, and one missed costs a mispriced risk.

import { DocumentKind } from "@/lib/underwriting-workbench/intake/types";
import { MissingDocument, RequiredDocument } from "@/lib/underwriting-workbench/stq/types";

export function findMissingDocuments(
  required: RequiredDocument[],
  documents: { kind: DocumentKind }[]
): MissingDocument[] {
  const present = new Set<DocumentKind>(documents.map((d) => d.kind));
  return required.filter((rd) => !present.has(rd.kind));
}

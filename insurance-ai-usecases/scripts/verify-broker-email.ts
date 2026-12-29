import "./_load-env";

/**
 * The broker email: greets, lists what arrived, says what is missing and why,
 * signs off, and ends with the FAQs. Never shows a rule code or a field key.
 *
 *   npm run verify:broker-email
 */

import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";
import { buildBrokerRequest } from "@/lib/underwriting-workbench/stq/broker-loop";
import { composeBrokerEmail } from "@/lib/underwriting-workbench/stq/broker-email";
import { renderChecklistRequest } from "@/lib/underwriting-workbench/stq/intake-checklist";
import { DOCUMENT_KIND_LABEL } from "@/lib/underwriting-workbench/stq/doc-kinds";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

async function main() {
  const d = (await runStqPipeline({ lineId: "property", files: await loadSamplePackFiles("SUB-2026-0001"), submissionRef: "UK-PROP-2026-01" })).dossier;
  const request = buildBrokerRequest(d);
  const email = composeBrokerEmail({
    reference: "UK-PROP-2026-01",
    insured: d.executiveSummary.insured,
    brokerName: "Jane Holloway",
    quoteBy: d.executiveSummary.quoteDeadline,
    received: (d.documents ?? []).map((x) => ({ fileName: x.fileName, kindLabel: DOCUMENT_KIND_LABEL[x.kind] ?? "other document" })),
    asks: request.items.map((i) => ({ item: i.item, why: i.why, urgency: i.urgency })),
  });
  const t = email.text;
  check("greets the broker by name", t.startsWith("Dear Jane Holloway,"));
  check("lists every document received", (d.documents ?? []).every((x) => t.includes(x.fileName)));
  check("says what is missing, with why", t.includes("WHAT WE STILL NEED") && t.includes("Why we need it:") && /survey/i.test(t));
  check("required items come first", t.indexOf("Required before we can quote") < t.indexOf("Needed to complete our assessment") || !t.includes("Needed to complete our assessment"));
  const faq = t.indexOf("FREQUENTLY ASKED QUESTIONS");
  check("FAQs come after the sign-off", faq > t.indexOf("Kind regards,") && faq > 0);
  for (const q of ["How should I send the documents?", "What happens once you receive them?", "Will this affect the quote date?", "Can you quote on the information you already have?", "Who can I speak to?"]) check(`FAQ: ${q}`, t.slice(faq).includes(q));
  check("no field key or document kind code reaches the broker", !/\b(sov_schedule|loss_run|acord_form|survey_report|financial_statement|annual_revenue)\b/.test(t));
  check("with something blocking, the FAQ does not promise a quote", /Not while an item marked as required/.test(t));
  check("the subject carries the reference and the insured", email.subject.includes("UK-PROP-2026-01") && (!d.executiveSummary.insured || email.subject.includes(d.executiveSummary.insured)));
  check("the HTML version escapes what it prints", !composeBrokerEmail({ received: [{ fileName: "<script>.pdf", kindLabel: "x" }], asks: [] }).html.includes("<script>"));
  const noName = composeBrokerEmail({ received: [], asks: [{ item: "The loss run", why: "w", urgency: "blocking" }] });
  check("no name typed: a neutral greeting, never an invented one", noName.text.startsWith("Dear Colleague,"));
  const intake = renderChecklistRequest([{ kind: "loss_run", label: "loss run", critical: true, why: "Five years of claims." } as never], { reference: "R", received: [{ fileName: "a.pdf", kind: "sov_schedule" }] });
  check("the intake checklist email uses the same template", intake.text.includes("FREQUENTLY ASKED QUESTIONS") && intake.text.includes("a.pdf (schedule of values)") && !!intake.html);

  console.log(failures === 0 ? "\nThe broker email reads like one a broker expects to receive." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});

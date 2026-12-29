import "./_load-env";

/**
 * The intake checklist: a complete pack continues, an incomplete one produces
 * a request for exactly what is missing, in words.
 *
 *   npm run verify:intake-checklist
 *
 * No model, database or mail provider. Runs the shipped packs through the real
 * intake parser rather than hand-written document lists.
 */

import fs from "node:fs";
import { ingestSubmission } from "@/lib/underwriting-workbench/intake";
import { loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";
import { evaluateIntakeChecklist, renderChecklistRequest } from "@/lib/underwriting-workbench/stq/intake-checklist";
import { sendEmail } from "@/lib/underwriting-workbench/stq/email";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

async function main() {
  console.log("=== A complete pack continues ===");
  const clean = await ingestSubmission(await loadSamplePackFiles("SUB-2026-0002"));
  const cleanList = await evaluateIntakeChecklist("property", clean.documents);
  check("the clean pack is complete", cleanList.available && cleanList.complete);

  console.log("\n=== Remove the loss run: it is asked for, and only it ===");
  const files = await loadSamplePackFiles("SUB-2026-0002");
  const noLoss = await ingestSubmission(files.filter((f) => !/loss/i.test(f.fileName)));
  const list = await evaluateIntakeChecklist("property", noLoss.documents);
  check("the checklist is available", list.available);
  if (list.available) {
    check("exactly the loss run is missing", list.missing.length === 1 && list.missing[0].kind === "loss_run", list.missing.map((m) => m.kind).join(","));
    check("a missing loss run blocks continuing", !list.criticalComplete);
    check("every other item shows as received", list.items.filter((i) => i.received).length === list.items.length - 1);
    const { subject, text } = renderChecklistRequest(list.missing, { reference: "UK-PROP-2026-01" });
    check("the email says what is needed, in words", /loss run/i.test(text) && /Required before we can quote/.test(text));
    check("the email gives the reason", /claims record/i.test(text));
    check("the email carries no document kind or rule code", !/loss_run|sov_schedule|V\d{3}/.test(text + subject));
    check("the subject carries the reference", subject.includes("UK-PROP-2026-01"));
  }

  console.log("\n=== An optional gap does not block ===");
  const noSurvey = await ingestSubmission(files.filter((f) => !/survey/i.test(f.fileName)));
  const l2 = await evaluateIntakeChecklist("property", noSurvey.documents);
  check("a missing survey is reported", l2.available && !l2.complete);
  check("but required documents are all in", l2.available && l2.criticalComplete);

  console.log("\n=== Honest when it cannot check ===");
  const stub = await evaluateIntakeChecklist("casualty", []);
  check("an unconfigured line says so, and is not 'complete'", !stub.available && !("complete" in stub));
  const unknown = await evaluateIntakeChecklist("nonsense", []);
  check("an unknown line says so", !unknown.available);

  console.log("\n=== Sending ===");
  const saved = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  const r = await sendEmail({ to: "broker@example.co.uk", subject: "s", text: "t" });
  if (saved) process.env.RESEND_API_KEY = saved;
  check("with no mail provider nothing is reported as sent", !r.sent && !!r.reason);

  console.log("\n=== No model decides ===");
  for (const f of ["lib/underwriting-workbench/stq/intake-checklist.ts", "lib/underwriting-workbench/stq/document-checklist.ts"]) {
    const src = fs.readFileSync(f, "utf8");
    check(`${f.split("/").pop()} imports no model code`, !/agents\/run|\/llm"|runAgent|callLlm/.test(src));
  }

  console.log(failures === 0 ? "\nThe checklist asks for what is missing and nothing else." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}
main();

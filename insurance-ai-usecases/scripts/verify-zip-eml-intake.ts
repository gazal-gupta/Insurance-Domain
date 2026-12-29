import "./_load-env";

/**
 * A zip or an .eml is a wrapper, not a document.
 *
 * Runs real archives and a real MIME message through the actual unzip/email
 * parsers and through `ingestSubmission()` itself, and checks the one thing
 * that matters: wrapping a known-good pack in a zip must produce the same
 * structured result as uploading it unwrapped — nothing about the wrapper
 * should change what the pipeline reads.
 *
 *   npm run verify:zip-eml-intake
 */

import fs from "node:fs";
import path from "node:path";
import AdmZip from "adm-zip";
import { isZip, unzipSubmission } from "@/lib/underwriting-workbench/intake/zip";
import { isEmailFile, parseEmailFile } from "@/lib/underwriting-workbench/intake/eml";
import { expandIntakeFiles } from "@/lib/underwriting-workbench/intake/normalize";
import { ingestSubmission } from "@/lib/underwriting-workbench/intake";
import { loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}
function section(title: string): void {
  console.log(`\n=== ${title} ===`);
}

/** A minimal, real multipart/mixed message: a text body plus one attachment. */
function buildRawEml(): Buffer {
  const boundary = "----test-boundary-9f2a";
  const attachmentContent = Buffer.from("Location,TIV\n1 Test Street,1000000\n", "utf8").toString("base64");
  const raw = [
    `From: "Jane Broker" <jane@brokerage.example>`,
    `To: underwriting@insurer.example`,
    `Subject: RENEWAL | Test Insured Ltd | Property`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    ``,
    `--${boundary}`,
    `Content-Type: text/plain; charset=utf-8`,
    ``,
    `Please find attached the renewal submission for Test Insured Ltd.`,
    `Effective date 1 January 2027.`,
    ``,
    `--${boundary}`,
    `Content-Type: text/csv; name="schedule.csv"`,
    `Content-Transfer-Encoding: base64`,
    `Content-Disposition: attachment; filename="schedule.csv"`,
    ``,
    attachmentContent,
    `--${boundary}--`,
    ``,
  ].join("\r\n");
  return Buffer.from(raw, "utf8");
}

async function main(): Promise<void> {
  section("Neither parser calls a model");
  for (const file of [
    "lib/underwriting-workbench/intake/zip.ts",
    "lib/underwriting-workbench/intake/eml.ts",
    "lib/underwriting-workbench/intake/normalize.ts",
  ]) {
    const src = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    check(`${file} imports no agent/provider module`, !/runAgent|callLlm|provider-chain|from ["']@\/lib\/underwriting-workbench\/agents/.test(src));
  }

  section("Recognising a wrapper");
  check("a .zip file is recognised", isZip("pack.zip"));
  check("a .ZIP file (case-insensitive) is recognised", isZip("Pack.ZIP"));
  check("a .pdf is not a zip", !isZip("survey.pdf"));
  check("an .eml file is recognised", isEmailFile("broker.eml"));
  check("a .txt is not an email", !isEmailFile("notes.txt"));

  section("Unzipping — junk is dropped, real files are kept");
  const zip = new AdmZip();
  zip.addFile("01_Note.txt", Buffer.from("hello", "utf8"));
  zip.addFile("subfolder/02_Deep.txt", Buffer.from("nested", "utf8"));
  zip.addFile("__MACOSX/01_Note.txt", Buffer.from("junk", "utf8"));
  zip.addFile(".DS_Store", Buffer.from("junk", "utf8"));
  const unzipped = unzipSubmission(zip.toBuffer());
  check("real top-level and nested files are extracted", unzipped.some((f) => f.fileName === "01_Note.txt") && unzipped.some((f) => f.fileName === "02_Deep.txt"));
  check("a nested file is flattened to its own name, not its path", unzipped.every((f) => !f.fileName.includes("/")));
  check("__MACOSX metadata is dropped", !unzipped.some((f) => f.fileName.includes("__MACOSX")));
  check("no junk file reaches the list at all", unzipped.length === 2, `${unzipped.length} file(s): ${unzipped.map((f) => f.fileName).join(", ")}`);

  section("Reading a raw .eml");
  const eml = await parseEmailFile(buildRawEml());
  check("the subject is read", eml.subject === "RENEWAL | Test Insured Ltd | Property", eml.subject ?? "(null)");
  check("the sender is read", (eml.from ?? "").includes("jane@brokerage.example"), eml.from ?? "(null)");
  check("the body text is read", eml.bodyText.includes("renewal submission for Test Insured Ltd"));
  check("the attachment is extracted", eml.attachments.length === 1, `${eml.attachments.length}`);
  check("the attachment keeps its filename", eml.attachments[0]?.fileName === "schedule.csv", eml.attachments[0]?.fileName);
  check("the attachment content survives round-trip", eml.attachments[0]?.buffer.toString("utf8").includes("Test Street"));

  section("Expanding a mixed batch — a zip and an email together");
  const expanded = await expandIntakeFiles([
    { fileName: "pack.zip", buffer: zip.toBuffer() },
    { fileName: "broker.eml", buffer: buildRawEml() },
  ]);
  check("the zip's contents are in the flattened list", expanded.some((f) => f.fileName === "01_Note.txt"));
  check("the email's body becomes its own text file", expanded.some((f) => /email body\)\.txt$/.test(f.fileName)));
  check("the email's attachment is in the flattened list", expanded.some((f) => f.fileName === "schedule.csv"));
  check("nothing named .zip or .eml survives expansion", !expanded.some((f) => isZip(f.fileName) || isEmailFile(f.fileName)));

  section("A known-good pack, zipped, reads the same as unzipped");
  const unwrapped = await loadSamplePackFiles("SUB-2026-0002");
  const baseline = await ingestSubmission(unwrapped);

  const packZip = new AdmZip();
  for (const f of unwrapped) packZip.addFile(f.fileName, f.buffer);
  const wrapped = await ingestSubmission([{ fileName: "SUB-2026-0002.zip", buffer: packZip.toBuffer(), mimeType: "application/zip" }]);

  check("the same number of documents is classified", wrapped.documents.length === baseline.documents.length, `${wrapped.documents.length} vs ${baseline.documents.length}`);
  check("the same schedule is parsed", wrapped.schedules.length === baseline.schedules.length && wrapped.schedules[0]?.summary.totalTiv === baseline.schedules[0]?.summary.totalTiv);
  check("the same loss run is parsed", wrapped.lossRuns.length === baseline.lossRuns.length);
  check("nothing needs review that did not before", wrapped.needsReview.length === baseline.needsReview.length);
  check("nothing is unreadable that was not before", wrapped.unreadable.length === baseline.unreadable.length);
  check(
    "every original filename survives unwrapped, not renamed to the zip's",
    unwrapped.every((f) => wrapped.documents.some((d) => d.fileName === f.fileName))
  );

  console.log(failures === 0 ? "\nA wrapper changes nothing about what the pipeline reads.\n" : `\n${failures} check(s) failed.\n`);
  process.exit(failures === 0 ? 0 : 1);
}

void main();

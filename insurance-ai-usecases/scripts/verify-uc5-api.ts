/**
 * UC5 Phase 8 gate — the API, driven from a script before any UI exists.
 *
 *   npm run verify:uc5-api              (expects a dev server on :3000)
 *   BASE=http://localhost:3001 npm run verify:uc5-api
 *
 * Building the UI first is how a pipeline's failures become hard to see: a
 * broken stream looks like a slow page. This drives the real routes over HTTP,
 * reads the NDJSON as it arrives, and then checks that what was streamed
 * matches what was written to the database.
 *
 * Everything it creates is marked source='seed' and deleted at the end.
 */

import fs from "node:fs";
import path from "node:path";

function loadEnvLocal() {
  const file = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(file)) throw new Error(".env.local not found — run from the repo root");
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!m) continue;
    if (!process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
}

const BASE = process.env.BASE ?? "http://localhost:3000";
const API = `${BASE}/api/bordereaux-workbench`;

const checks: { label: string; ok: boolean; detail: string }[] = [];
const record = (label: string, ok: boolean, detail = "") => {
  checks.push({ label, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
};

interface StreamedEvent {
  type: string;
  [k: string]: unknown;
}

/** Reads an NDJSON response line by line, as it arrives. */
async function readNdjson(res: Response): Promise<StreamedEvent[]> {
  const events: StreamedEvent[] = [];
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (line.trim()) events.push(JSON.parse(line));
    }
  }
  if (buffer.trim()) events.push(JSON.parse(buffer));
  return events;
}

async function main() {
  loadEnvLocal();
  const { supabaseAdmin: db } = await import("../lib/supabase/server");

  try {
    await fetch(BASE, { method: "HEAD" });
  } catch {
    console.error(`No server at ${BASE}. Start the dev server (harness preview), then re-run.`);
    process.exit(1);
  }

  const created: { fileId?: number; binderId?: number } = {};

  try {
    // -- Bad input is rejected, not streamed ---------------------------------

    const badProgramme = await fetch(`${API}/process`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ programmeId: "not_a_programme", riskFileId: "ugly-june-2026" }),
    });
    record("an unknown programme is a 400, not a stream", badProgramme.status === 400, `status ${badProgramme.status}`);

    const badFile = await fetch(`${API}/process`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ riskFileId: "no-such-file" }),
    });
    const badFileBody = await badFile.json();
    record(
      "an unknown file is a 400 that names what is available",
      badFile.status === 400 && Array.isArray(badFileBody.known) && badFileBody.known.length > 0,
      (badFileBody.known ?? []).join(", ")
    );

    // -- The real run --------------------------------------------------------

    const res = await fetch(`${API}/process`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        riskFileId: "ugly-june-2026",
        claimsFileId: "claims-june-2026",
        extractBinder: false,
        daysLate: 22,
        seed: true,
      }),
    });

    record("the stream is NDJSON", (res.headers.get("content-type") ?? "").includes("x-ndjson"), res.headers.get("content-type") ?? "");
    const events = await readNdjson(res);
    record("progress arrives as multiple events, not one blob", events.length >= 5, `${events.length} events`);

    const kinds = events.map((e) => e.type);
    record(
      "the stream reports agent progress",
      kinds.includes("agent_done") && kinds.includes("decision"),
      Array.from(new Set(kinds)).join(", ")
    );
    record(
      "an agent that was skipped says so rather than going silent",
      events.some((e) => e.type === "agent_skipped"),
      String(events.find((e) => e.type === "agent_skipped")?.reason ?? "none skipped")
    );
    record("no error event", !kinds.includes("error"), String(events.find((e) => e.type === "error")?.message ?? ""));

    const result = events.find((e) => e.type === "result");
    record("the last line is the result", !!result && kinds[kinds.length - 1] === "result", kinds[kinds.length - 1]);
    if (!result) throw new Error("no result event — cannot continue");

    created.fileId = result.fileId as number;
    created.binderId = result.binderId as number;

    record("a decision was reached", typeof result.decision === "string", String(result.decision));
    record(
      "findings were found and every one was written",
      (result.findings as number) > 0 && result.findings === result.findingsInserted,
      `${result.findings} found, ${result.findingsInserted} written, ${(result.rejectedFindings as unknown[]).length} rejected`
    );
    record("rows were written", (result.rowsInserted as number) === 12, `${result.rowsInserted} rows`);
    record(
      "the audit rows were linked to the file",
      (result.auditRowsLinked as number) > 0,
      `${result.auditRowsLinked} linked`
    );
    record(
      "what could not be assessed is returned with the result",
      Array.isArray(result.notAssessed) && (result.notAssessed as unknown[]).length > 0,
      String((result.notAssessed as string[])[0] ?? "").slice(0, 70)
    );

    // -- What was streamed matches what was stored ---------------------------

    const findingsRes = await fetch(`${API}/files/${created.fileId}/findings`);
    const findingsBody = await findingsRes.json();
    record("findings read back over HTTP", findingsRes.ok, `status ${findingsRes.status}`);
    record(
      "the stored count matches the streamed count",
      findingsBody.counts.total === result.findingsInserted,
      `${findingsBody.counts.total} stored vs ${result.findingsInserted} streamed`
    );
    record(
      "every stored finding carries its rule id",
      findingsBody.findings.every((f: { rule_id: string | null }) => !!f.rule_id)
    );
    record(
      "a cell-scoped finding reads back with its coordinates and raw value",
      findingsBody.findings
        .filter((f: { scope: string }) => f.scope === "cell")
        .every((f: { sheet: string; source_row: number; source_column: string; raw_value: string }) =>
          Boolean(f.sheet && f.source_row && f.source_column && f.raw_value !== null)
        ),
      `${findingsBody.findings.filter((f: { scope: string }) => f.scope === "cell").length} cell-scoped`
    );

    const breaches = findingsBody.findings.filter((f: { type: string }) => f.type === "binder_breach");
    record(
      "every breach reads back with its clause text, not just a clause number",
      breaches.length > 0 &&
        breaches.every((f: { dab_binder_terms: { clause_quote: string; verified: boolean } | null }) =>
          Boolean(f.dab_binder_terms && f.dab_binder_terms.clause_quote.length > 20 && f.dab_binder_terms.verified)
        ),
      `${breaches.length} breaches, first cites "${breaches[0]?.dab_binder_terms?.clause_ref}"`
    );
    record(
      "a finding joins back to the row it came from",
      findingsBody.findings.some((f: { dab_rows: unknown }) => f.dab_rows !== null)
    );
    record(
      "the caveats travel with the findings",
      Array.isArray(findingsBody.notAssessed) && findingsBody.notAssessed.length > 0,
      `${findingsBody.notAssessed.length} caveat(s)`
    );

    const filtered = await fetch(`${API}/files/${created.fileId}/findings?severity=critical`);
    const filteredBody = await filtered.json();
    record(
      "findings can be filtered by severity",
      filteredBody.findings.every((f: { severity: string }) => f.severity === "critical") &&
        filteredBody.findings.length < findingsBody.findings.length,
      `${filteredBody.findings.length} critical of ${findingsBody.findings.length}`
    );

    // -- Binder terms --------------------------------------------------------

    const termsRes = await fetch(`${API}/binders/${created.binderId}/terms`);
    const termsBody = await termsRes.json();
    record("binder terms read back over HTTP", termsRes.ok && termsBody.counts.total === 11, `${termsBody.counts.total} terms`);
    record(
      "every term carries its clause text and page",
      termsBody.terms.every((t: { clause_quote: string; page: number }) => t.clause_quote.length > 20 && t.page > 0)
    );
    record(
      "unverified terms are named, not left to be inferred",
      Array.isArray(termsBody.unverifiedTermIds) && termsBody.unverifiedTermIds.length === 0,
      `${termsBody.unverifiedTermIds.length} unverified`
    );

    // -- 404s ----------------------------------------------------------------

    const missing = await fetch(`${API}/files/99999999/findings`);
    record("a missing file is a 404", missing.status === 404, `status ${missing.status}`);

    // -- The audit trail -----------------------------------------------------

    const auditRes = await fetch(`${API}/files/${created.fileId}/audit`);
    const auditBody = await auditRes.json();
    record("the audit trail reads back over HTTP", auditRes.ok, `${auditBody.counts?.calls} model call(s)`);
    record(
      "every model call is recorded with its provider and duration",
      auditBody.modelCalls.every((c: { provider: string; duration_ms: number }) => !!c.provider && c.duration_ms >= 0),
      auditBody.modelCalls.map((c: { agent_name: string }) => c.agent_name).join(", ")
    );
    record(
      "the deterministic agents are named, so no audit row cannot read as did-not-run",
      auditBody.deterministicAgents.length === 6 &&
        auditBody.deterministicAgents.every((a: { whyNotAModel: string }) => (a.whyNotAModel ?? "").length > 40),
      `${auditBody.deterministicAgents.length} listed with reasons`
    );
    record(
      "an LLM agent that did not run on this file is named too",
      auditBody.llmAgentsNotCalled.some((a: { name: string }) => a.name === "agent1_binder_terms"),
      auditBody.llmAgentsNotCalled.map((a: { name: string }) => a.name).join(", ") || "none"
    );

    // -- The seed marker -----------------------------------------------------

    const { data: fileRow } = await db.from("dab_files").select("source").eq("id", created.fileId).single();
    record("a seeded run is marked as seeded", fileRow?.source === "seed", String(fileRow?.source));
  } finally {
    if (created.fileId) await db.from("dab_files").delete().eq("id", created.fileId);
    if (created.binderId) await db.from("dab_binders").delete().eq("id", created.binderId);
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
  if (failed.length) {
    console.log("Failed:", failed.map((f) => f.label).join(", "));
    process.exit(1);
  }
  console.log("UC5 Phase 8 gate: the API holds.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

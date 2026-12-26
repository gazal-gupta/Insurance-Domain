/**
 * Downloads the UK Sanctions List — the sole official list of UK sanctions
 * designations since 28 January 2026 (it replaced the OFSI Consolidated List).
 *
 *   npx tsx scripts/fetch-uk-sanctions-list.ts
 *
 * Public source, published by the Foreign, Commonwealth & Development Office at
 * a static URL. Several formats exist; the loader reads the CSV.
 *
 * The file is NOT committed, and that is a deliberate design decision rather
 * than a size concern: a sanctions list is only meaningful as at a date. A copy
 * frozen in git would keep passing its own tests for years while quietly going
 * out of date, and a screening agent that silently uses a stale list is worse
 * than no screening at all — it produces a clean report that means nothing.
 *
 * Alongside the CSV this script writes a small fetch record (where the copy came
 * from, when, and a checksum). The loader uses it for two separate tests:
 * FRESHNESS (how long ago was this fetched?) and SOURCE OF RECORD (is this
 * still the list the authority publishes?). A freshness check alone cannot
 * detect a list that has been retired — which is what happened to the OFSI
 * Consolidated List.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_CSV, DEFAULT_META, MIN_PLAUSIBLE_ROWS, SOURCE_URL, splitCsvRecords } from "../lib/bordereaux-workbench/screening/uksl";

async function main() {
  const url = process.argv[2] ?? SOURCE_URL;
  console.log(`Fetching ${url}`);

  const res = await fetch(url);
  if (!res.ok) throw new Error(`UK Sanctions List download failed: ${res.status} ${res.statusText}`);

  const text = await res.text();

  // Refuse to record something that is not the list, rather than writing it and
  // letting the loader discover it later.
  const records = splitCsvRecords(text);
  const header = records.find((r) => r.some((c) => c.trim() === "Unique ID") && r.some((c) => c.trim() === "Name 6"));
  if (!header) {
    throw new Error(
      `The download does not have the UK Sanctions List columns ("Unique ID", "Name 6"). First line: ${text.slice(0, 120).replace(/\s+/g, " ")}`
    );
  }
  if (records.length < MIN_PLAUSIBLE_ROWS) {
    throw new Error(`Only ${records.length} records downloaded; expected thousands. Refusing to write a truncated list.`);
  }

  fs.mkdirSync(path.dirname(DEFAULT_CSV), { recursive: true });
  fs.writeFileSync(DEFAULT_CSV, text);
  fs.writeFileSync(
    DEFAULT_META,
    JSON.stringify(
      {
        source_url: url,
        fetched_at: new Date().toISOString(),
        http_last_modified: res.headers.get("last-modified"),
        sha256: crypto.createHash("sha256").update(text).digest("hex"),
        records: records.length,
      },
      null,
      2
    ) + "\n"
  );

  console.log(`Wrote ${DEFAULT_CSV}`);
  console.log(`  ${(text.length / 1024 / 1024).toFixed(1)}MB, ${records.length - 1} rows`);
  console.log(`  last-modified: ${res.headers.get("last-modified") ?? "not stated"}`);
  if (url !== SOURCE_URL) console.log(`  WARNING: ${url} is not the recorded source of record; the loader will refuse this copy.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

/**
 * UC5 Phase 3 gate — the reference data the deterministic agents stand on.
 *
 *   npm run verify:uc5-reference
 *
 * The spec's gate: every mandatory field for both live programmes resolves, and
 * a known sanctions-list name matches. Beyond that, this asserts the things that would
 * silently make the validators useless:
 *
 *   - the alias index returns AMBIGUOUS headers as multiple candidates rather
 *     than silently picking one ("Premium", "Original Currency")
 *   - header matching is word-based, not substring
 *   - the value checkers accept real spreadsheet formatting (£1,200.00, (500))
 *     and reject what should be rejected
 *   - a conditional pattern (UK postcode) is NOT applied to values it cannot
 *     judge from the value alone
 *   - the sanctions loader runs TWO tests and refuses either failure: a stale copy,
 *     and a copy that is not from the list the authority publishes (the retired
 *     OFSI Consolidated List is the real example). The refusal logic is proven on
 *     small fixtures, so it does not depend on the network; the live list is then
 *     checked as a separate gate.
 */

import {
  allFields,
  candidatesForHeader,
  checkValue,
  dictionaryVersion,
  getField,
  mandatoryFields,
  parseAmount,
  validateMapping,
} from "../lib/bordereaux-workbench/crs/dictionary";
import {
  findExact,
  loadSanctionsList,
  MAX_LIST_AGE_DAYS,
  normaliseName,
  SanctionsListRetired,
  SanctionsListStale,
  SanctionsListUnavailable,
  SOURCE_URL,
} from "../lib/bordereaux-workbench/screening/uksl";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const checks: { label: string; ok: boolean; detail: string }[] = [];
const record = (label: string, ok: boolean, detail = "") => {
  checks.push({ label, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
};

// Fields both live programmes depend on. If any of these stop resolving, the
// row validator and the breach detector lose their footing.
const PROGRAMME_FIELDS: Record<string, string[]> = {
  uk_property_sme: [
    "CR0005", "CR0013", "CR0029", "CR0030", "CR0031", "CR0017", "CR0022",
    "CR0050", "CR0049", "CR0051", "CR0052", "CR0054", "CR0020", "CR0021",
    "CR0061", "CR0062", "CR0064", "CR0065",
  ],
  uk_motor_fleet: [
    "CR0005", "CR0013", "CR0029", "CR0030", "CR0031", "CR0017", "CR0022",
    "CR0050", "CR0033", "CR0028", "CR0020", "CR0021", "CR0061", "CR0064",
  ],
};

function main() {
  // -- Dictionary -----------------------------------------------------------

  const fields = allFields();
  record("CRS dictionary loads", fields.length > 200, `v${dictionaryVersion()}, ${fields.length} fields`);

  const mandatoryPremium = mandatoryFields("premium_core_risk");
  const mandatoryClaims = mandatoryFields("claims");
  record(
    "mandatory sets are non-trivial",
    mandatoryPremium.length >= 10 && mandatoryClaims.length >= 10,
    `premium=${mandatoryPremium.length}, claims=${mandatoryClaims.length}`
  );

  record(
    "every field carries a source page",
    fields.every((f) => f.source_page > 0),
    `min page ${Math.min(...fields.map((f) => f.source_page))}`
  );

  for (const [programme, ids] of Object.entries(PROGRAMME_FIELDS)) {
    const missing = ids.filter((id) => !getField(id));
    const unvalidated = ids.filter((id) => getField(id) && !getField(id)!.validator);
    record(`${programme}: every field resolves`, missing.length === 0, missing.join(", ") || `${ids.length} fields`);
    record(
      `${programme}: every field has a validator`,
      unvalidated.length === 0,
      unvalidated.join(", ") || "all covered"
    );
  }

  // -- Header resolution ----------------------------------------------------

  record(
    "resolves a plain header",
    candidatesForHeader("Total Sum Insured").includes("CR0052"),
    candidatesForHeader("Total Sum Insured").join(",")
  );
  record(
    "resolves a messy header",
    candidatesForHeader("  SUM_INSURED (GBP) ").includes("CR0052"),
    candidatesForHeader("  SUM_INSURED (GBP) ").join(",")
  );

  // The point of returning a list: these headers are genuinely ambiguous, and
  // a mapper that picks one silently is the bug this design exists to avoid.
  const currencyCandidates = candidatesForHeader("Original Currency");
  record(
    "ambiguous header returns multiple candidates",
    currencyCandidates.length > 1 && currencyCandidates.includes("CR0020") && currencyCandidates.includes("CR0109"),
    currencyCandidates.join(",")
  );
  const txCandidates = candidatesForHeader("Transaction Type");
  record(
    "ambiguous transaction-type header returns both fields",
    txCandidates.includes("CR0022") && txCandidates.includes("CR0056"),
    txCandidates.join(",")
  );

  // Substring matching would resolve this; word matching must not.
  const nonsense = candidatesForHeader("Premiumship");
  record(
    "does not match on substrings",
    !nonsense.includes("CR0021") && !nonsense.includes("CR0059"),
    nonsense.length ? nonsense.join(",") : "no candidates"
  );

  // -- Value checking -------------------------------------------------------

  record("parses £1,200.00", parseAmount("£1,200.00") === 1200, String(parseAmount("£1,200.00")));
  record("parses (500) as negative", parseAmount("(500)") === -500, String(parseAmount("(500)")));
  record("parses 45 231 with a space separator", parseAmount("45 231") === 45231, String(parseAmount("45 231")));
  record("rejects 'n/a' as an amount", parseAmount("n/a") === null, String(parseAmount("n/a")));

  const si = getField("CR0052")!;
  record("accepts a formatted amount for sum insured", checkValue(si, "£7,500,000.00").ok);
  record("rejects text for sum insured", !checkValue(si, "see attached").ok, checkValue(si, "see attached").reason ?? "");

  const inception = getField("CR0030")!;
  record("accepts dd/mm/yyyy for a date field", checkValue(inception, "01/06/2026").ok);
  record("accepts an Excel serial for a date field", checkValue(inception, "46174").ok);
  record("rejects a small integer as a date", !checkValue(inception, "42").ok, checkValue(inception, "42").reason ?? "");

  const country = getField("CR0050")!;
  record("accepts an ISO country code", checkValue(country, "GB").ok);
  record("rejects a country name where a code is required", !checkValue(country, "United Kingdom").ok);

  // CR0049's UK postcode pattern is conditional on the risk being GB, which a
  // single value cannot establish — so it must NOT be applied here.
  const postcode = getField("CR0049")!;
  record(
    "does not apply a conditional pattern blind",
    checkValue(postcode, "75008").ok,
    "a French postcode is not rejected by the UK pattern"
  );

  const good = validateMapping("CR0052", ["£7,500,000.00", "1,250,000", "(500)"]);
  record("accepts a mapping whose samples pass", good.accepted, `${good.failures.length} failures`);
  const bad = validateMapping("CR0030", ["Commercial Property", "Motor Fleet"]);
  record(
    "rejects a mapping whose samples fail",
    !bad.accepted,
    bad.failures.map((f) => f.reason).join("; ")
  );

  // -- Tax reference --------------------------------------------------------

  const ipt = JSON.parse(
    fs.readFileSync(path.join("data", "bordereaux-workbench", "screening", "ipt-rates.json"), "utf8")
  );
  record(
    "UK IPT standard rate present",
    ipt.territories?.GB?.taxes?.some((t: any) => t.type === "IPT" && typeof t.rate_percent === "number"),
    `${ipt.territories?.GB?.taxes?.[0]?.rate_percent}%`
  );
  record(
    "unknown-territory behaviour is stated, not assumed",
    typeof ipt.unknown_territory_behaviour === "string" && ipt.unknown_territory_behaviour.length > 20
  );

  // -- Sanctions list: the control logic, on fixtures -------------------------
  // These need no network. Names are invented; a real person's name is never
  // hard-coded into a test.

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "uksl-"));
  const HEADER =
    "Last Updated,Unique ID,OFSI Group ID,UN Reference Number,Name 1,Name 2,Name 3,Name 4,Name 5,Name 6,Name type,Regime Name,Address Country";
  const rows = [
    "2026-09-30,RUS0001,,,Alpha,Beta,,,,Specimenov,Primary name,Russia,Examplestan",
    "2026-09-30,RUS0001,,,Al,Specimenov,,,,,Alias,Russia,Examplestan",
    "2026-02-10,NEW0002,,,,,,,,Fictional Holdings Ltd,Primary name,Cyber,Examplestan",
    "2025-11-02,OLD0003,7777,,Gamma,,,,,Placeholder,Primary name,Syria,Exampleland",
  ];
  const write = (name: string, header: string, body: string[], meta: Record<string, unknown>) => {
    const csv = path.join(tmp, `${name}.csv`);
    const m = path.join(tmp, `${name}.json`);
    fs.writeFileSync(csv, [header, ...body].join("\n") + "\n");
    fs.writeFileSync(m, JSON.stringify(meta));
    return { csvPath: csv, metaPath: m };
  };
  const T0 = Date.parse("2026-10-01T09:00:00Z");
  const DAY = 86_400_000;
  const fixtureOk = write("fixture-ok", HEADER, rows, { source_url: SOURCE_URL, fetched_at: new Date(T0).toISOString() });
  const base = { ...fixtureOk, now: T0 + DAY, minRows: 3, noCache: true };
  const expectThrow = (fn: () => unknown, cls: new (...a: never[]) => Error) => {
    try {
      fn();
      return false;
    } catch (e) {
      return e instanceof cls;
    }
  };

  const fx = loadSanctionsList(base);
  record(
    "a UK Sanctions List-format fixture parses, with unique IDs, aliases and the legacy group ID",
    fx.targets.length === 4 &&
      fx.targets.some((t) => t.uniqueId === "NEW0002" && t.ofsiGroupId === "") &&
      fx.targets.some((t) => t.uniqueId === "OLD0003" && t.ofsiGroupId === "7777") &&
      fx.publishedIso === "2026-09-30",
    `${fx.targets.length} entries, latest change ${fx.publishedIso}`
  );
  record(
    "an entry designated after 28 Jan 2026 is found by its unique ID alone (no OFSI Group ID)",
    findExact("Fictional Holdings Ltd", fx).some((t) => t.uniqueId === "NEW0002" && !t.ofsiGroupId)
  );
  record(
    "an alias row is found by exact match",
    findExact("al specimenov", fx).some((t) => t.uniqueId === "RUS0001" && t.nameType === "Alias")
  );
  record(
    "TEST 1 (freshness): a copy fetched longer ago than the limit is refused",
    expectThrow(() => loadSanctionsList({ ...base, now: T0 + (MAX_LIST_AGE_DAYS + 5) * DAY }), SanctionsListStale)
  );
  record(
    "freshness is measured from the FETCH, not from the newest entry in the file",
    (() => {
      const l = loadSanctionsList({ ...base, now: T0 + (MAX_LIST_AGE_DAYS - 1) * DAY });
      return l.ageDays === MAX_LIST_AGE_DAYS - 1 && l.publishedIso === "2026-09-30";
    })()
  );
  const legacyMeta = write("legacy-source", HEADER, rows, {
    source_url: "https://ofsistorage.blob.core.windows.net/publishlive/2022format/ConList.csv",
    fetched_at: new Date(T0).toISOString(),
  });
  record(
    "TEST 2 (source of record): a RECENT copy fetched from the retired OFSI source is refused",
    expectThrow(() => loadSanctionsList({ ...legacyMeta, now: T0 + DAY, minRows: 3, noCache: true }), SanctionsListRetired)
  );
  const legacyFormat = write(
    "legacy-format",
    "Name 6,Name 1,Name 2,Name 3,Name 4,Name 5,Title,Group ID,Regime,Country",
    ["Specimenov,Alpha,,,,,,7777,Russia,Examplestan"],
    { source_url: SOURCE_URL, fetched_at: new Date(T0).toISOString() }
  );
  record(
    "TEST 2 (format): a file in the retired OFSI column layout is refused even if labelled with the right source",
    expectThrow(() => loadSanctionsList({ ...legacyFormat, now: T0 + DAY, minRows: 1, noCache: true }), SanctionsListRetired)
  );
  record(
    "a truncated download (too few entries) is refused",
    expectThrow(() => loadSanctionsList({ ...fixtureOk, now: T0 + DAY, noCache: true }), SanctionsListUnavailable)
  );
  record(
    "a missing copy is refused, not treated as an empty list",
    expectThrow(() => loadSanctionsList({ csvPath: path.join(tmp, "nope.csv"), metaPath: path.join(tmp, "nope.json"), noCache: true }), SanctionsListUnavailable)
  );
  fs.rmSync(tmp, { recursive: true, force: true });

  // -- Sanctions list: the live copy ------------------------------------------
  // The gate that fails when the real list cannot be loaded, is old, or is not
  // the authority's own. In CI the fetch step runs first.

  try {
    const list = loadSanctionsList();
    record(
      "UK Sanctions List loads, is current and is from the authority's source",
      list.targets.length > 1000 && list.ageDays <= MAX_LIST_AGE_DAYS,
      `${list.targets.length} entries, latest change ${list.publishedIso ?? "not stated"}, fetched ${list.fetchedIso.slice(0, 10)} (${list.ageDays}d ago)`
    );

    // Take a real target from the loaded list and confirm it matches by name.
    // Hard-coding a person's name into a test would be a choice about a real
    // individual; sampling the list proves the same thing.
    const sample = list.targets.find((t) => t.name.split(" ").length >= 2 && t.uniqueId)!;
    const hits = findExact(sample.name, list);
    record(
      "a known sanctions-list name matches",
      hits.some((h) => h.uniqueId === sample.uniqueId),
      `entry ${sample.uniqueId} (${sample.regime || "regime not stated"})`
    );

    record(
      "matching survives case and punctuation",
      findExact(sample.name.toUpperCase().replace(/ /g, "  "), list).some((h) => h.uniqueId === sample.uniqueId),
      normaliseName(sample.name).slice(0, 40)
    );

    record(
      "a name that is not on the list does not match",
      findExact("Specimen Trading Limited", list).length === 0
    );
  } catch (err) {
    if (err instanceof SanctionsListUnavailable || err instanceof SanctionsListStale || err instanceof SanctionsListRetired) {
      // This is the loader working, not failing — but the gate cannot pass
      // without a current list from the right source, and saying so is the point.
      record("UK Sanctions List loads, is current and is from the authority's source", false, `${err.constructor.name}: ${(err as Error).message}`);
    } else throw err;
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
  if (failed.length) {
    console.log("Failed:", failed.map((f) => f.label).join(", "));
    process.exit(1);
  }
  console.log("UC5 Phase 3 gate: reference data holds.");
}

main();

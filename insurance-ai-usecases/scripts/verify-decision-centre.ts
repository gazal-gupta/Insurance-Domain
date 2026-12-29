/**
 * The Decision Centre's honesty contract.
 *
 *   npm run verify:decision-centre
 *
 * This screen is modelled on a product concept whose figures are captioned
 * "illustrative workbench metric". A caption is not a control: at two metres
 * in a boardroom, an illustrative number and a measured one look identical.
 * So the provenance is carried by the payload, and these checks are what stop
 * it drifting back.
 *
 * Runs with no database and no model on purpose — that is the configuration in
 * which a tile is most tempted to invent something to fill itself.
 */

import "./_load-env";
import { GET } from "../app/api/underwriting-workbench/decision-centre/route";

let failures = 0;

function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

const PROVENANCES = ["observed", "synthetic", "assumption", "unavailable"];

interface Tile {
  label: string;
  value: string | null;
  detail: string;
  provenance: string;
  unavailableReason?: string;
}

async function main(): Promise<void> {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    console.log("These checks assert the no-database contract; unset NEXT_PUBLIC_SUPABASE_URL to run them.");
    process.exit(0);
  }

  const res = await GET();
  const body = (await res.json()) as {
    databaseConfigured: boolean;
    tiles: Tile[];
    queue: { synthetic: boolean; reasons: string[]; ref: string }[];
    lead: {
      synthetic: boolean;
      components: { label: string; weight: number; score: number; rationale: string }[];
      band: string;
      bands: { green: number; amber: number };
      complexityScore: number;
      checkpoints: string[];
    } | null;
    note: string;
  };

  check("responds without a database", res.status === 200);
  check("says the database is not configured", body.databaseConfigured === false);

  console.log("\n=== Every tile states where its number came from ===");
  check("tiles are present", body.tiles.length > 0, `${body.tiles.length} tiles`);
  for (const tile of body.tiles) {
    check(`${tile.label}: provenance is one of the four`, PROVENANCES.includes(tile.provenance), tile.provenance);
    // A number with no provenance is the exact failure this screen exists to
    // avoid — it reads as authoritative and nothing on screen contradicts it.
    check(`${tile.label}: a shown value carries a source`, tile.value == null || tile.provenance !== "unavailable");
    check(
      `${tile.label}: an unavailable tile says why`,
      tile.provenance !== "unavailable" || Boolean(tile.unavailableReason),
    );
  }

  console.log("\n=== Nothing claims to be measured when nothing was measured ===");
  // With no database there are no saved runs at all, so "observed" cannot be
  // true of any tile. A regression here is the one that matters: it is how a
  // demo starts reporting a saving nobody measured.
  const claimingObserved = body.tiles.filter((t) => t.provenance === "observed");
  check("no tile claims 'observed' with no saved runs", claimingObserved.length === 0,
    claimingObserved.map((t) => t.label).join(", "));

  console.log("\n=== The sample pack is shown, and marked as the sample pack ===");
  check("the queue is not empty", body.queue.length > 0);
  check("every queue row from the pack is marked synthetic", body.queue.every((q) => q.synthetic));
  check("every queue row states why it is ranked there", body.queue.every((q) => q.reasons.length > 0));

  console.log("\n=== The recommendation explains itself ===");
  check("a lead recommendation is present", body.lead != null);
  if (body.lead) {
    const lead = body.lead;
    check("it is marked synthetic", lead.synthetic === true);
    check("it carries its triage components", lead.components.length >= 4, `${lead.components.length}`);
    check("every component states a weight", lead.components.every((c) => c.weight > 0));
    check("every component states a rationale", lead.components.every((c) => c.rationale.trim().length > 0));
    // Reproducibility: a band means nothing after a config change unless the
    // thresholds that produced it travel with it.
    check("the thresholds that produced the band travel with it",
      typeof lead.bands.green === "number" && typeof lead.bands.amber === "number",
      `green ${lead.bands.green} / amber ${lead.bands.amber}`);
    check("the band agrees with the score and thresholds",
      lead.band === (lead.complexityScore <= lead.bands.green ? "GREEN"
        : lead.complexityScore <= lead.bands.amber ? "AMBER" : "RED"),
      `${lead.complexityScore} → ${lead.band}`);
    // The pack ships with seeded defects. A pipeline that surfaces none of
    // them scores identically to one that is broken.
    check("the seeded defects surface as human checkpoints", lead.checkpoints.length > 0,
      `${lead.checkpoints.length}`);
    check("no checkpoint shows a bare rule code",
      lead.checkpoints.every((c) => c.trim().length > 10 && !/^[A-Z]\d{3}\b\s*$/.test(c.trim())));
  }

  console.log("\n=== The note says what the screen is showing ===");
  check("the note names the missing database", /database/i.test(body.note));

  // -------------------------------------------------------------------------
  // A provider's error message is not a sentence for an underwriter.
  //
  // `Groq 404: {"error":{"message":"The model ... does not exist"}}` reached
  // the dossier, the plain-English overview and the live run screen, because
  // the pipeline records the provider's own words — correctly, for the audit
  // trail — and the screens printed that string. Two readers, two needs.
  console.log("\n=== Technical detail stays on the record, not on the screen ===");
  {
    const { plainReason, plainStepLabel, plainStepsNotRun } = await import(
      "../lib/underwriting-workbench/stq/plain-reason"
    );

    const raw =
      'Groq 404: {"error":{"message":"The model `llama-3.3-70b-versatile` does not exist","code":"model_not_found"}}';
    const said = plainReason(raw);
    check("a retired model reads as a model that is unavailable", /no longer available/i.test(said), said);
    check("no status code reaches the screen", !/\b404\b/.test(said), said);
    check("no provider name reaches the screen", !/groq/i.test(said), said);
    check("no JSON reaches the screen", !/[{}]/.test(said), said);

    // The provider's message for an oversized request carries the code
    // `rate_limit_exceeded`, so without its own pattern it reads as "wait and
    // retry" — advice that can never work, because the request is larger than
    // the whole per-minute allowance.
    const tooLarge = plainReason(
      'Groq 413: {"error":{"message":"Request too large for model `openai/gpt-oss-120b` on tokens per minute (TPM): Limit 8000, Requested 8118, please reduce your message size and try again.","code":"rate_limit_exceeded"}}'
    );
    check("an oversized request is not reported as a rate limit", /too large/i.test(tooLarge), tooLarge);
    check("and it says waiting will not help", /waiting does not change that/i.test(tooLarge), tooLarge);

    check("a rate limit says the limit was reached",
      /usage limit/i.test(plainReason("Groq 429 (rate limited): rate_limit_exceeded")));
    check("a timeout says it did not answer in time",
      /did not answer in time/i.test(plainReason("TypeError: terminated caused by UND_ERR_BODY_TIMEOUT")));
    check("an unreachable model says none could be reached",
      /could be reached/i.test(plainReason("fetch failed ECONNREFUSED 127.0.0.1:11434")));

    // The rule that matters most: a message nobody anticipated must not be
    // passed through, because an unmatched provider string is exactly the one
    // least likely to mean anything to a reader.
    const unknown = plainReason("EPIPE while writing to upstream shard 7");
    check("an unrecognised failure is not passed through raw", !/EPIPE|shard/i.test(unknown), unknown);
    check("and it still says the step did not complete", /did not (run|complete)/i.test(unknown), unknown);

    // And never in the reassuring direction: a step that did not run must
    // never read as one that ran and found nothing.
    for (const sample of [raw, "Groq 429", "timeout", "", "something nobody predicted"]) {
      check(`a failure never implies the step succeeded (${sample.slice(0, 18) || "empty"})`,
        !/completed successfully|no issues|passed|all clear/i.test(plainReason(sample)));
    }

    check("a step identifier is shown as its name",
      plainStepLabel("appetite_and_pricing") === "Appetite and pricing", plainStepLabel("appetite_and_pricing"));
    check("a catalogue step uses the catalogue label",
      plainStepLabel("extraction") === "Submission extraction", plainStepLabel("extraction"));
    check("an unknown identifier is still made readable",
      plainStepLabel("some_new_step") === "Some new step", plainStepLabel("some_new_step"));

    const rows = plainStepsNotRun([{ step: "extraction", reason: raw }]);
    check("the rendered row carries neither the identifier nor the raw reason",
      rows[0].label === "Submission extraction" && !/404|groq/i.test(rows[0].message), JSON.stringify(rows[0]));
  }

  // -------------------------------------------------------------------------
  // An opacity modifier on a hex colour token renders nothing.
  //
  // `text-wb-rail-ink/90` compiles to a colour built from channel numbers, and
  // `--wb-rail-ink` holds `#E4EFEC`. The result is invalid, the browser
  // discards it, and the text falls back to near-black — which on the dark
  // rail meant the entire primary navigation was invisible until hover, where
  // `hover:text-white` is a valid colour. It looked like a hover-reveal menu
  // somebody had designed on purpose.
  //
  // Nothing type-checks a Tailwind class, so this is the only place it can be
  // caught short of looking at every screen.
  console.log("\n=== No opacity modifier on a --wb-* colour token ===");
  {
    const { readFileSync, readdirSync, statSync } = await import("node:fs");
    const path = await import("node:path");

    const files: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir)) {
        if (entry === "node_modules" || entry === ".next") continue;
        const full = path.join(dir, entry);
        if (statSync(full).isDirectory()) walk(full);
        else if (/\.tsx?$/.test(entry)) files.push(full);
      }
    };
    walk("components");
    walk("app");

    // e.g. text-wb-rail-ink/90, bg-wb-accent/40, border-wb-line/50
    const offender = /\b(?:text|bg|border|ring|fill|stroke|from|via|to|divide|outline|shadow|accent|caret|decoration|placeholder)-wb-[a-z0-9-]+\/\d{1,3}\b/g;
    const hits: string[] = [];
    for (const f of files) {
      for (const m of Array.from(readFileSync(f, "utf8").matchAll(offender))) {
        hits.push(`${f}: ${m[0]}`);
      }
    }
    check("no --wb-* token carries an opacity modifier", hits.length === 0, hits.slice(0, 5).join("  |  "));
  }

  console.log(`\n${failures === 0 ? "Decision Centre states the source of every number it shows." : `${failures} check(s) FAILED.`}`);
  process.exit(failures === 0 ? 0 : 1);
}

void main();

import { supabaseAdmin } from "@/lib/supabase/server";
import { ExtractedEntity } from "@/lib/fraud-workbench/lines/types";

export interface EntityConnectionRow {
  entity_type: string;
  entity_value: string;
  connected_claim_ids: number[];
  is_ring: boolean;
}

export interface EntityLinkResult {
  connections: EntityConnectionRow[];
  ringDetected: boolean;
  connectionCount: number; // distinct other claims sharing at least one entity
}

function normalizeValue(v: string): string {
  return v.trim().toLowerCase();
}

const entityKey = (entityType: string, normalizedValue: string) => `${entityType}:${normalizedValue}`;

// Postgres "undefined_table" / PostgREST "not in schema cache" — the
// fraud_claim_entities index table has not been migrated in yet.
function isMissingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    /could not find the table|relation .* does not exist/i.test(error.message ?? "")
  );
}

// A PostgREST `in.(...)` list with every value quoted and escaped. The
// client's own .in() only quotes values containing `,()` and never escapes an
// embedded double quote or backslash, which entity values taken from free
// text (names, addresses, nicknames) can and do contain.
function inList(values: string[]): string {
  const quoted = values.map((v) => '"' + v.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"');
  return `(${quoted.join(",")})`;
}

/**
 * "type:value" -> ids of prior claims on this line carrying that entity.
 *
 * Fast path: an indexed lookup on fraud_claim_entities for just the values
 * this claim carries — cost scales with the number of matches, not with the
 * size of the book.
 */
async function lookupViaIndex(
  productLine: string,
  currentClaimId: number,
  normalizedValues: string[]
): Promise<Map<string, number[]> | null> {
  const { data, error } = await supabaseAdmin
    .from("fraud_claim_entities")
    .select("claim_id, entity_type, normalized_value")
    .eq("product_line", productLine)
    .neq("claim_id", currentClaimId)
    .filter("normalized_value", "in", inList(normalizedValues))
    .order("claim_id", { ascending: true });
  if (error) {
    if (isMissingTable(error)) return null;
    throw error;
  }

  const byKey = new Map<string, number[]>();
  for (const row of data ?? []) {
    const key = entityKey(row.entity_type, row.normalized_value);
    const ids = byKey.get(key);
    if (ids) ids.push(row.claim_id);
    else byKey.set(key, [row.claim_id]);
  }
  return byKey;
}

/**
 * Fallback for a database without the index table: the original full scan of
 * prior claims, but indexed in a single pass rather than re-walking every
 * prior claim's entities once per entity on the current claim.
 */
async function lookupViaScan(
  productLine: string,
  currentClaimId: number,
  wanted: Set<string>
): Promise<Map<string, number[]>> {
  const { data: priorClaims, error } = await supabaseAdmin
    .from("fraud_claims")
    .select("id, extraction")
    .eq("product_line", productLine)
    .neq("id", currentClaimId)
    .order("id", { ascending: true });
  if (error) throw error;

  const byKey = new Map<string, number[]>();
  for (const prior of priorClaims ?? []) {
    const priorEntities: ExtractedEntity[] = (prior.extraction as { entities?: ExtractedEntity[] } | null)?.entities ?? [];
    const seen = new Set<string>();
    for (const e of priorEntities) {
      const key = entityKey(e.entity_type, normalizeValue(e.value));
      if (!wanted.has(key) || seen.has(key)) continue;
      seen.add(key);
      const ids = byKey.get(key);
      if (ids) ids.push(prior.id);
      else byKey.set(key, [prior.id]);
    }
  }
  return byKey;
}

// Agent 3 (Entity Link) — deterministic, no LLM call. Cross-references this
// claim's extracted entities against every prior claim on the same product
// line, per UC3_BUILD_PROMPTS.md Phase 3: builds a connection map and flags
// a ring when 3+ claims share 2+ entity values.
export async function runEntityLink(
  productLine: string,
  currentClaimId: number,
  entities: ExtractedEntity[]
): Promise<EntityLinkResult> {
  if (entities.length === 0) {
    return { connections: [], ringDetected: false, connectionCount: 0 };
  }

  const normalized = entities.map((e) => normalizeValue(e.value));
  const wanted = new Set<string>();
  const wantedValues = new Set<string>();
  entities.forEach((e, i) => {
    if (!normalized[i]) return;
    wanted.add(entityKey(e.entity_type, normalized[i]));
    wantedValues.add(normalized[i]);
  });
  if (wanted.size === 0) {
    return { connections: [], ringDetected: false, connectionCount: 0 };
  }

  const priorByKey =
    (await lookupViaIndex(productLine, currentClaimId, Array.from(wantedValues))) ??
    (await lookupViaScan(productLine, currentClaimId, wanted));

  // claimId -> set of "entity_type:value" strings shared with the current claim
  const sharedByClaimId = new Map<number, Set<string>>();
  const connectionRows: { entity_type: string; entity_value: string; connected_claim_ids: number[] }[] = [];

  entities.forEach((entity, i) => {
    const normalizedValue = normalized[i];
    if (!normalizedValue) return;

    const key = entityKey(entity.entity_type, normalizedValue);
    const priorIds = priorByKey.get(key);
    if (!priorIds || priorIds.length === 0) return;

    for (const priorId of priorIds) {
      let shared = sharedByClaimId.get(priorId);
      if (!shared) sharedByClaimId.set(priorId, (shared = new Set()));
      shared.add(key);
    }
    connectionRows.push({
      entity_type: entity.entity_type,
      entity_value: entity.value,
      connected_claim_ids: [currentClaimId, ...priorIds],
    });
  });

  // Ring: at least 2 OTHER claims each share 2+ distinct entity values with
  // this claim — i.e. 3+ claims (this one plus 2+ others) linked by 2+
  // shared entities each.
  let claimsWithTwoPlusSharedEntities = 0;
  sharedByClaimId.forEach((s) => {
    if (s.size >= 2) claimsWithTwoPlusSharedEntities++;
  });
  const ringDetected = claimsWithTwoPlusSharedEntities >= 2;

  const connections: EntityConnectionRow[] = connectionRows.map((row) => ({
    ...row,
    is_ring: ringDetected,
  }));

  return { connections, ringDetected, connectionCount: sharedByClaimId.size };
}

/**
 * Records a claim's entities in the lookup index. Called at the point the
 * claim's extraction is persisted, so a claim becomes linkable at exactly the
 * same moment it did when linking read fraud_claims.extraction directly.
 */
export async function indexClaimEntities(
  productLine: string,
  claimId: number,
  entities: ExtractedEntity[]
): Promise<void> {
  const seen = new Set<string>();
  const rows: { claim_id: number; product_line: string; entity_type: string; normalized_value: string }[] = [];
  for (const e of entities) {
    const normalizedValue = normalizeValue(e.value);
    if (!normalizedValue) continue;
    const key = entityKey(e.entity_type, normalizedValue);
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push({ claim_id: claimId, product_line: productLine, entity_type: e.entity_type, normalized_value: normalizedValue });
  }
  if (rows.length === 0) return;

  const { error } = await supabaseAdmin
    .from("fraud_claim_entities")
    .upsert(rows, { onConflict: "claim_id,entity_type,normalized_value", ignoreDuplicates: true });
  if (error && !isMissingTable(error)) throw error;
}

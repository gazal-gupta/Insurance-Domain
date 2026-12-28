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

  const { data: priorClaims, error } = await supabaseAdmin
    .from("fraud_claims")
    .select("id, extraction")
    .eq("product_line", productLine)
    .neq("id", currentClaimId);
  if (error) throw error;

  // claimId -> set of "entity_type:value" strings shared with the current claim
  const sharedByClaimId = new Map<number, Set<string>>();
  const connectionRows: { entity_type: string; entity_value: string; connected_claim_ids: number[] }[] = [];

  for (const entity of entities) {
    const normalizedValue = normalizeValue(entity.value);
    if (!normalizedValue) continue;

    const matchingClaimIds: number[] = [currentClaimId];
    for (const prior of priorClaims ?? []) {
      const priorEntities: ExtractedEntity[] = (prior.extraction as { entities?: ExtractedEntity[] } | null)?.entities ?? [];
      const hasMatch = priorEntities.some(
        (e) => e.entity_type === entity.entity_type && normalizeValue(e.value) === normalizedValue
      );
      if (hasMatch) {
        matchingClaimIds.push(prior.id);
        const key = `${entity.entity_type}:${normalizedValue}`;
        if (!sharedByClaimId.has(prior.id)) sharedByClaimId.set(prior.id, new Set());
        sharedByClaimId.get(prior.id)!.add(key);
      }
    }

    if (matchingClaimIds.length > 1) {
      connectionRows.push({
        entity_type: entity.entity_type,
        entity_value: entity.value,
        connected_claim_ids: matchingClaimIds,
      });
    }
  }

  // Ring: at least 2 OTHER claims each share 2+ distinct entity values with
  // this claim — i.e. 3+ claims (this one plus 2+ others) linked by 2+
  // shared entities each.
  const claimsWithTwoPlusSharedEntities = Array.from(sharedByClaimId.values()).filter((s) => s.size >= 2).length;
  const ringDetected = claimsWithTwoPlusSharedEntities >= 2;

  const connections: EntityConnectionRow[] = connectionRows.map((row) => ({
    ...row,
    is_ring: ringDetected,
  }));

  return { connections, ringDetected, connectionCount: sharedByClaimId.size };
}

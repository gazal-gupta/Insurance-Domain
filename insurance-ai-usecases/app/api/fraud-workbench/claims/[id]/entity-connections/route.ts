import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Backs the entity network graph panel — every fraud_entity_connections row
// for this claim, plus the connected claims' own summary fields so the
// graph can render node labels/badges without a second round trip.
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const claimId = Number(params.id);
  if (!Number.isInteger(claimId) || claimId <= 0) {
    return NextResponse.json({ error: "invalid claim id" }, { status: 400 });
  }

  const { data: connections, error } = await supabaseAdmin
    .from("fraud_entity_connections")
    .select("*")
    .eq("claim_id", claimId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const connectedIds = new Set<number>();
  for (const c of connections ?? []) {
    for (const id of (c.connected_claim_ids as number[]) ?? []) {
      if (id !== claimId) connectedIds.add(id);
    }
  }

  const { data: connectedClaims, error: claimsError } =
    connectedIds.size > 0
      ? await supabaseAdmin
          .from("fraud_claims")
          .select("id,claim_ref,product_line,risk_band,fraud_score,claim_narrative")
          .in("id", Array.from(connectedIds))
      : { data: [], error: null };
  if (claimsError) return NextResponse.json({ error: claimsError.message }, { status: 500 });

  return NextResponse.json({ connections, connectedClaims });
}

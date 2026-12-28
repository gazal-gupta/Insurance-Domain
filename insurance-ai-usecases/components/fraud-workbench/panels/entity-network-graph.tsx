"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { RiskBandChip } from "@/components/fraud-workbench/panels/status";

// react-force-graph-2d touches window/canvas — must be client-only, no SSR.
// Cast to any: the library's generic NodeObject/LinkObject types fight our
// GraphNode/GraphLink shape through the dynamic-import wrapper.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), { ssr: false }) as any;

interface ConnectionRow {
  entity_type: string;
  entity_value: string;
  connected_claim_ids: number[];
  is_ring: boolean;
}

interface ConnectedClaim {
  id: number;
  claim_ref: string;
  product_line: string;
  risk_band: string | null;
  fraud_score: number | null;
  claim_narrative: string;
}

interface GraphNode {
  id: string;
  kind: "claim" | "entity";
  label: string;
  claim?: ConnectedClaim | { id: number; claim_ref: string; risk_band: null; fraud_score: null };
  isCenter?: boolean;
}

interface GraphLink {
  source: string;
  target: string;
  entityType: string;
  isRing: boolean;
}

// UC3_SPEC.md section 5: force-directed graph — nodes = claims + entities,
// edges = "appears in." A ring is visually obvious when 3+ claims share 2+
// entities (fraud_entity_connections.is_ring, computed by Agent 3).
export function EntityNetworkGraph({ claimId }: { claimId: number }) {
  const [connections, setConnections] = useState<ConnectionRow[]>([]);
  const [connectedClaims, setConnectedClaims] = useState<ConnectedClaim[]>([]);
  const [selected, setSelected] = useState<GraphNode | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/fraud-workbench/claims/${claimId}/entity-connections`)
      .then((r) => r.json())
      .then((data) => {
        setConnections(data.connections ?? []);
        setConnectedClaims(data.connectedClaims ?? []);
      })
      .finally(() => setLoading(false));
  }, [claimId]);

  const { nodes, links } = useMemo(() => {
    const nodeMap = new Map<string, GraphNode>();
    const linkList: GraphLink[] = [];
    const centerId = `claim-${claimId}`;
    nodeMap.set(centerId, { id: centerId, kind: "claim", label: `This claim`, isCenter: true });

    for (const conn of connections) {
      const entityId = `entity-${conn.entity_type}-${conn.entity_value}`;
      if (!nodeMap.has(entityId)) {
        nodeMap.set(entityId, { id: entityId, kind: "entity", label: `${conn.entity_type}: ${conn.entity_value}` });
      }
      for (const cid of conn.connected_claim_ids) {
        const claimNodeId = `claim-${cid}`;
        if (!nodeMap.has(claimNodeId)) {
          const found = connectedClaims.find((c) => c.id === cid);
          nodeMap.set(claimNodeId, {
            id: claimNodeId,
            kind: "claim",
            label: found?.claim_ref ?? `Claim ${cid}`,
            claim: found ?? { id: cid, claim_ref: `Claim ${cid}`, risk_band: null, fraud_score: null },
            isCenter: cid === claimId,
          });
        }
        linkList.push({ source: claimNodeId, target: entityId, entityType: conn.entity_type, isRing: conn.is_ring });
      }
    }

    return { nodes: Array.from(nodeMap.values()), links: linkList };
  }, [connections, connectedClaims, claimId]);

  if (loading) return <p className="text-xs text-muted-foreground">Loading entity graph…</p>;
  if (connections.length === 0) {
    return <p className="text-xs text-muted-foreground">No entity connections to graph yet — this claim doesn&apos;t share any entity with a prior claim on this line.</p>;
  }

  return (
    <div className="rounded-md border">
      <div className="h-64 w-full overflow-hidden rounded-md bg-muted/30">
        <ForceGraph2D
          graphData={{ nodes, links }}
          width={560}
          height={256}
          nodeLabel={(n: GraphNode) => n.label}
          nodeColor={(n: GraphNode) => (n.kind === "entity" ? "#0A7A8C" : n.isCenter ? "#0D2B54" : "#B91C1C")}
          nodeVal={(n: GraphNode) => (n.kind === "entity" ? 3 : n.isCenter ? 8 : 5)}
          linkColor={(l: GraphLink) => (l.isRing ? "#DC2626" : "#94A3B8")}
          linkWidth={(l: GraphLink) => (l.isRing ? 2.5 : 1)}
          onNodeClick={(n: GraphNode) => setSelected(n)}
          cooldownTicks={80}
        />
      </div>
      {selected && (
        <div className="border-t p-3 text-xs">
          <p className="mb-1 font-semibold">{selected.label}</p>
          {selected.kind === "claim" && selected.claim?.risk_band && (
            <div className="flex items-center gap-2">
              <RiskBandChip band={selected.claim.risk_band} />
              <span className="text-muted-foreground">score {selected.claim.fraud_score}</span>
            </div>
          )}
          {selected.kind === "claim" && "claim_narrative" in (selected.claim ?? {}) && (
            <p className="mt-1 text-muted-foreground">{(selected.claim as ConnectedClaim).claim_narrative.slice(0, 240)}…</p>
          )}
        </div>
      )}
    </div>
  );
}

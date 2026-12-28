"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Pause, Play, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/fraud-workbench/panels/app-header";
import { RiskBandChip } from "@/components/fraud-workbench/panels/status";

interface FraudClaim {
  id: number;
  claim_ref: string;
  product_line: string;
  fraud_score: number | null;
  risk_band: string | null;
  claim_narrative: string;
  created_at: string;
}

// Replays the most recently processed batch/claims on a 2s timer,
// newest-scored-first — a simulated real-time fraud monitoring feed for
// demo purposes (UC3_BUILD_PROMPTS.md Phase 9).
export default function FeedPage() {
  const [pool, setPool] = useState<FraudClaim[]>([]);
  const [visible, setVisible] = useState<FraudClaim[]>([]);
  const [playing, setPlaying] = useState(true);
  const idxRef = useRef(0);

  useEffect(() => {
    fetch("/api/fraud-workbench/claims")
      .then((r) => r.json())
      .then((d) => {
        const claims: FraudClaim[] = (d.claims ?? []).filter((c: FraudClaim) => c.risk_band);
        // Oldest first in the replay pool, so the feed reveals in original processing order.
        setPool([...claims].reverse());
      });
  }, []);

  useEffect(() => {
    if (!playing || pool.length === 0) return;
    const t = setInterval(() => {
      if (idxRef.current >= pool.length) {
        idxRef.current = 0;
        setVisible([]);
        return;
      }
      const next = pool[idxRef.current];
      idxRef.current += 1;
      setVisible((v) => [next, ...v].slice(0, 25));
    }, 2000);
    return () => clearInterval(t);
  }, [playing, pool]);

  return (
    <>
      <AppHeader active="feed" />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold">
              <Radio className="size-5 text-red-600" aria-hidden />
              Live Alert Feed
            </h1>
            <p className="text-sm text-muted-foreground">Replaying processed claims, newest at top — one claim every 2s.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
            {playing ? "Pause" : "Resume"}
          </Button>
        </div>

        {pool.length === 0 && (
          <div className="flex h-40 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
            No processed claims yet — process or batch-upload some claims in the workbench first.
          </div>
        )}

        <ul className="space-y-2">
          <AnimatePresence initial={false}>
            {visible.map((c) => (
              <motion.li
                key={c.id}
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3"
              >
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold">
                    {c.claim_ref} <span className="ml-1 capitalize text-muted-foreground">{c.product_line}</span>
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{c.claim_narrative}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs font-semibold tabular-nums">{c.fraud_score}</span>
                  {c.risk_band && <RiskBandChip band={c.risk_band} />}
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </main>
    </>
  );
}

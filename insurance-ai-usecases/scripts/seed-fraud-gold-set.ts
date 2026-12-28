// Seeds fraud_gold_test_cases from data/fraud-workbench/rules/<line>/gold_test_set.json.
// Run with: npx tsx scripts/seed-fraud-gold-set.ts
// Requires the 20260714030000_init_uc3_fraud_schema.sql migration to already
// be applied (run it in the Supabase SQL editor first).
import { supabaseAdmin } from "@/lib/supabase/server";
import { LINE_LIST } from "@/lib/fraud-workbench/lines/registry";

async function main() {
  let total = 0;
  for (const line of LINE_LIST) {
    const cases = await line.loadGoldTestSet();
    const rows = cases.map((c) => ({
      product_line: line.id,
      narrative: c.narrative,
      ground_truth: c.ground_truth,
    }));
    const { error } = await supabaseAdmin.from("fraud_gold_test_cases").insert(rows);
    if (error) throw error;
    console.log(`Seeded ${rows.length} gold cases for ${line.label}`);
    total += rows.length;
  }
  console.log(`Done — ${total} gold test cases seeded.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

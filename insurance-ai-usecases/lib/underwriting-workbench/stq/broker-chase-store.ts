// The Supabase store behind the missing-document API. Kept apart from
// broker-chase.ts so the rules can be checked with no database, against an
// in-memory store with the same semantics.
//
// The claim is atomic because the table has a unique index on (caller,
// submission_key, fingerprint): two concurrent inserts cannot both succeed,
// and the loser reads the winner's row. That index, not a read-then-write in
// this file, is what stops a retried call emailing a broker twice.

import { supabaseAdmin } from "@/lib/supabase/server";
import type { ChaseRow, ChaseRowInsert, ChaseStore } from "./broker-chase";

const TABLE = "uw_stq_broker_chases";
export const CHASE_COLUMNS =
  "id, created_at, caller, submission_key, line_id, run_id, fingerprint, outcome, reason, broker_email, " +
  "mandatory_missing, optional_missing, received, email_subject, email_text, email_provider, provider_message_id, " +
  "email_sent_at, attempts, webhook_status, webhook_attempts, webhook_error, webhook_delivered_at";

export const supabaseChaseStore: ChaseStore = {
  async countRecent(caller, since) {
    const { count, error } = await supabaseAdmin.from(TABLE).select("id", { count: "exact", head: true }).eq("caller", caller).gte("created_at", since);
    if (error) throw new Error(error.message);
    return count ?? 0;
  },
  async countSentTo(email, since) {
    const { count, error } = await supabaseAdmin
      .from(TABLE)
      .select("id", { count: "exact", head: true })
      .eq("outcome", "sent")
      .eq("broker_email", email.toLowerCase())
      .gte("email_sent_at", since);
    if (error) throw new Error(error.message);
    return count ?? 0;
  },
  async claim(row: ChaseRowInsert) {
    const { data, error } = await supabaseAdmin.from(TABLE).insert(row).select(CHASE_COLUMNS).single();
    if (!error) return { claimed: true, row: data as unknown as ChaseRow };
    if (error.code !== "23505") throw new Error(error.message);
    const { data: existing, error: readError } = await supabaseAdmin
      .from(TABLE)
      .select(CHASE_COLUMNS)
      .eq("caller", row.caller)
      .eq("submission_key", row.submission_key)
      .eq("fingerprint", row.fingerprint as string)
      .single();
    if (readError || !existing) throw new Error(readError?.message ?? "Claimed request could not be read back.");
    return { claimed: false, existing: existing as unknown as ChaseRow };
  },
  async reclaim(id) {
    const { data, error } = await supabaseAdmin
      .from(TABLE)
      .update({ outcome: "pending", updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("outcome", "not_sent")
      .select("id");
    if (error) throw new Error(error.message);
    return (data ?? []).length === 1;
  },
  async update(id, patch) {
    const { data, error } = await supabaseAdmin
      .from(TABLE)
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select(CHASE_COLUMNS)
      .single();
    if (error || !data) throw new Error(error?.message ?? `Request ${id} could not be updated.`);
    return data as unknown as ChaseRow;
  },
  async list(caller, key) {
    const { data, error } = await supabaseAdmin.from(TABLE).select(CHASE_COLUMNS).eq("caller", caller).eq("submission_key", key).order("id", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as ChaseRow[];
  },
};

import { createClient, SupabaseClient } from "@supabase/supabase-js";

// Server-only client for API routes. Uses the service role key, which
// bypasses RLS — never import this from client components.
//
// Built lazily. The client used to be constructed at module scope, which meant
// importing this file threw "supabaseUrl is required" when no database was
// configured — and because Next.js collects every route at build time, one
// unconfigured environment failed the whole build and every page with it.
// A workbench that cannot start without a database is a workbench nobody can
// try, so the failure is deferred to the first actual query.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Whether a database is configured. Call this before a write that the feature
 * can do without, so the feature degrades instead of failing.
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(url && serviceKey);
}

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local to enable saving and history."
    );
  }
  if (!client) client = createClient(url as string, serviceKey as string, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

/**
 * Proxied so that importing this module never constructs a client. Property
 * access builds it on demand, so existing `supabaseAdmin.from(...)` call sites
 * are unchanged and still throw — just at query time rather than import time.
 */
export const supabaseAdmin: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    const real = getClient() as unknown as Record<string | symbol, unknown>;
    const value = Reflect.get(real, prop, receiver);
    return typeof value === "function" ? value.bind(real) : value;
  },
});

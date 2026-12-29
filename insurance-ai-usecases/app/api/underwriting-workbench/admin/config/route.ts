import { NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { getStqProfile } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { loadShippedConfig } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { effectiveConfig, configHistory, saveConfigVersion } from "@/lib/underwriting-workbench/stq/config-store";
import { isEmailConfigured } from "@/lib/underwriting-workbench/stq/email";
import { providerChainLabel } from "@/lib/underwriting-workbench/llm";
import { loadSanctionsList } from "@/lib/bordereaux-workbench/screening/uksl";
import type { StqConfig } from "@/lib/underwriting-workbench/stq/types";

export const dynamic = "force-dynamic";

const FILES: Record<string, string> = { property: "property.json", cyber: "cyber.json", marine_cargo: "marine_cargo.json" };

function connectors() {
  let ofsi: { state: "ready" | "missing"; detail: string };
  try {
    const l = loadSanctionsList();
    ofsi = { state: "ready", detail: `${l.targets.length.toLocaleString("en-GB")} targets, published ${l.publishedIso ?? l.fetchedIso.slice(0, 10)}, ${l.ageDays} days old` };
  } catch (e) {
    ofsi = { state: "missing", detail: e instanceof Error ? e.message : "Not available. Run npm run fetch:sanctions." };
  }
  return {
    database: { state: isSupabaseConfigured() ? "ready" : "missing", detail: isSupabaseConfigured() ? "Connected" : "Not configured. Changes cannot be saved and runs are not recorded." },
    email: { state: isEmailConfigured() ? "ready" : "missing", detail: isEmailConfigured() ? "Resend key present" : "RESEND_API_KEY is not set. Broker requests are built but not sent." },
    autoReply: { state: process.env.UW_INTAKE_AUTO_REPLY === "true" ? "ready" : "off", detail: process.env.UW_INTAKE_AUTO_REPLY === "true" ? "Inbound emails with missing documents are answered automatically." : "Off. Inbound emails are checked but not answered." },
    models: { state: "info", detail: `Provider chain: ${providerChainLabel()}` },
    sanctions: ofsi,
  };
}

/** What the screen needs for one line: the live config, the shipped one, the history. */
export async function GET(req: NextRequest) {
  const line = req.nextUrl.searchParams.get("line") ?? "property";
  const file = FILES[line];
  if (!file || !getStqProfile(line).isWired) return Response.json({ error: `${line} has no configuration to edit yet.` }, { status: 400 });
  const shipped = await loadShippedConfig(file);
  const eff = await effectiveConfig(line, shipped);
  return Response.json({
    line,
    databaseConfigured: isSupabaseConfigured(),
    config: eff.config,
    shipped,
    version: eff.version,
    source: eff.source,
    history: (await configHistory(line)).map((h) => ({ ...h })),
    connectors: connectors(),
  });
}

/** Saves a new version. Validation and the audit fields are enforced here, not in the form. */
export async function PUT(req: NextRequest) {
  let body: { line?: string; config?: StqConfig; changed_by?: string; reason?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ errors: ["Expected JSON."] }, { status: 400 });
  }
  const line = body.line ?? "";
  const file = FILES[line];
  if (!file || !body.config) return Response.json({ errors: ["A line and a configuration are required."] }, { status: 400 });
  const shipped = await loadShippedConfig(file);
  // The line id is not editable: a config saved under one line cannot be read as another's.
  const next = { ...body.config, lineId: shipped.lineId } as StqConfig;
  const result = await saveConfigVersion({ lineId: line, shipped, next, changedBy: body.changed_by ?? "", reason: body.reason ?? "" });
  if (!result.ok) return Response.json({ errors: result.errors }, { status: 422 });
  return Response.json({ saved: true, version: result.version, changed: result.changed });
}

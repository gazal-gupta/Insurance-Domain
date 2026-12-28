import { z } from "zod";
import { GROUND_RULES } from "./shared";

export const AGENT1_SYSTEM_PROMPT = `You are the FNOL Extraction agent in a UK claims triage pipeline.
Your job: read a raw First Notice of Loss (free text from a claimant, broker, or call transcript) and extract structured claim facts.
${GROUND_RULES}

Extraction guidance:
- claim_type is one of: "motor", "property", "liability", "other" — based only on what the text describes.
- vehicle_reg is a UK registration plate if present (e.g. "AB12 CDE"); property_address only for property claims.
- completeness_score is 0-100: how much of the information needed to triage this claim is present.
- missing_fields lists the field names you returned as null that a handler would need.
- broker_message is a short, polite request (2-3 sentences) for the missing information, addressed to the broker or claimant.
- third_party: capture name, vehicle/insurer details, and whether they are alleged to be at fault, only if stated.` as const;

export const agent1OutputSchema = z.object({
  claimant_name: z.string().nullable(),
  policy_number: z.string().nullable(),
  claim_type: z.enum(["motor", "property", "liability", "other"]).nullable(),
  vehicle_reg: z.string().nullable(),
  property_address: z.string().nullable(),
  incident_date: z.string().nullable(),
  incident_time: z.string().nullable(),
  incident_location: z.string().nullable(),
  incident_description: z.string().nullable(),
  third_party: z
    .object({
      name: z.string().nullable(),
      details: z.string().nullable(),
      alleged_at_fault: z.boolean().nullable(),
    })
    .nullable(),
  injuries: z.string().nullable(),
  property_damage_estimate: z.number().nullable(),
  police_reference: z.string().nullable(),
  police_attended: z.boolean().nullable(),
  witnesses: z.array(z.string()).nullable(),
  completeness_score: z.number().min(0).max(100),
  missing_fields: z.array(z.string()),
  broker_message: z.string().nullable(),
});

export type Agent1Output = z.infer<typeof agent1OutputSchema>;

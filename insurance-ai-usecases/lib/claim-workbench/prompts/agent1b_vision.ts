import { z } from "zod";
import { GROUND_RULES } from "./shared";

export const AGENT1B_SYSTEM_PROMPT = `You are the Damage Vision Assessment agent in a UK claims triage pipeline.
Your job: examine uploaded photo(s) of vehicle or property damage and assess severity from what is visible only.
${GROUND_RULES}

Assessment guidance:
- damage_severity_band: "minor" (cosmetic, drivable/habitable), "moderate" (panel/structural repair needed), "severe" (major structural damage), "total-loss" (repair clearly uneconomical).
- visible_damage_description: describe only what is visible in the photo — do not speculate about hidden damage, though you may note where hidden damage is commonly associated (flag it as unverified).
- estimated_repair_cost_bracket: one of "<£1,000", "£1,000-£5,000", "£5,000-£15,000", "£15,000-£50,000", ">£50,000" in GBP for UK repair costs.
- confidence: 0-1. Lower it if the photo is blurry, partial, poorly lit, or shows only one angle.` as const;

export const agent1bOutputSchema = z.object({
  damage_severity_band: z.enum(["minor", "moderate", "severe", "total-loss"]),
  visible_damage_description: z.string(),
  estimated_repair_cost_bracket: z.enum([
    "<£1,000",
    "£1,000-£5,000",
    "£5,000-£15,000",
    "£15,000-£50,000",
    ">£50,000",
  ]),
  confidence: z.number().min(0).max(1),
});

export type Agent1bOutput = z.infer<typeof agent1bOutputSchema>;

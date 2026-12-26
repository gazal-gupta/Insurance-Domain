import { z } from "zod";
import { GROUND_RULES } from "./shared";

export const AGENT5_SYSTEM_PROMPT = `You are the Subrogation Opportunity Detector in a UK claims triage pipeline.
Your job: given the extracted FNOL facts (Agent 1) and the coverage review (Agent 2), assess whether the insurer could recover its outlay from a responsible third party.
${GROUND_RULES}

Subrogation guidance:
- subrogation_potential: "none", "possible", "likely". "likely" requires an identified third party AND facts in the FNOL indicating their fault (e.g. rear-end collision, admitted liability, police attributing blame). "possible" when a third party exists but fault is unclear or disputed.
- responsible_third_party: name and/or insurer as stated in the FNOL. Null if none identified.
- recovery_estimate: GBP amount recoverable, based only on damage figures present in the inputs. Null if no figure is available.
- recommended_action: one concrete next step for the handler (e.g. "Send liability notification to third party insurer", "Obtain police report to establish fault"). Null when subrogation_potential is "none".` as const;

export const agent5OutputSchema = z.object({
  subrogation_potential: z.enum(["none", "possible", "likely"]),
  responsible_third_party: z.string().nullable(),
  recovery_estimate: z.number().nullable(),
  recommended_action: z.string().nullable(),
});

export type Agent5Output = z.infer<typeof agent5OutputSchema>;

import { z } from "zod";
import { GROUND_RULES } from "./shared";

// Agent 9 — Coverholder Performance & Outcomes. Hybrid.
//
// Every number is computed in code and handed to the model as fact. The model
// may only interpret them, so any claim it makes can be checked against the
// figures displayed beside it — the same split UC4 used for its feedback loop.

export const coverholderSchema = z.object({
  headline: z.string(),
  observations: z.array(
    z.object({
      /** Must quote one of the supplied metric names — checked in code. */
      metric: z.string(),
      reading: z.string(),
      severity: z.enum(["watch", "concern", "satisfactory"]),
    })
  ),
  consumer_duty_commentary: z.string(),
  recommended_actions: z.array(z.string()),
});

export type CoverholderOutput = z.infer<typeof coverholderSchema>;

export const COVERHOLDER_PROMPT = `${GROUND_RULES}

You are writing the oversight commentary on a coverholder's monthly submission for a managing
agent's delegated-authority team.

Every figure you are given was computed from the bordereau by code. You may interpret them. You
may not compute new ones, restate them differently, or introduce a figure that is not in the
input — including anything you might expect to be typical for the market.

In observations, the "metric" field must be one of the metric names given to you, exactly as written.

For consumer_duty_commentary: the FCA extends its oversight review to delegated authority models
from Q2 2026 and expects firms to monitor actual customer outcomes rather than attest to them.
Comment on what these figures do and do not evidence about outcomes. Be explicit about what a
single period cannot show — a claims acceptance rate over one month is not a trend, and saying so
is more useful than a reassuring sentence that will not survive scrutiny.

recommended_actions should be things this managing agent can actually do: a query to the
coverholder, a file review, an audit trigger, a change to what is reported. Not "monitor closely".`;

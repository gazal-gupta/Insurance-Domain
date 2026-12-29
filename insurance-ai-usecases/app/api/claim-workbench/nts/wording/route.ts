import { NextRequest } from "next/server";
import { loadBoundPolicy } from "@/lib/claim-workbench/nts/underwriting-file";
import { answerWordingQuestion } from "@/lib/claim-workbench/nts/wording";

export const maxDuration = 120;

/** A question about the policy wording, answered with the clauses it turns on. */
export async function POST(req: NextRequest) {
  let body: { policy_number?: string; question?: string; use_model?: boolean };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const question = (body.question ?? "").trim();
  if (!body.policy_number || question.length < 5) return Response.json({ error: "A policy number and a question are required." }, { status: 400 });
  if (question.length > 500) return Response.json({ error: "Keep the question under 500 characters." }, { status: 400 });

  try {
    const policy = await loadBoundPolicy(body.policy_number);
    return Response.json(await answerWordingQuestion(policy, question, { useModel: body.use_model !== false }));
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 404 });
  }
}

import { NextRequest } from "next/server";
import { uwFeedbackStore } from "@/lib/claim-workbench/nts/uw-feedback";

export const dynamic = "force-dynamic";

/** Claim findings released to underwriting, newest first. `?submission=` narrows to one underwriting submission. */
export async function GET(req: NextRequest) {
  const submission = req.nextUrl.searchParams.get("submission") ?? undefined;
  return Response.json({ records: await uwFeedbackStore.list(submission) });
}

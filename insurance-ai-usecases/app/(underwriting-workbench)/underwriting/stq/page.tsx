import { redirect } from "next/navigation";

/**
 * Superseded by /underwriting/runs/new.
 *
 * This was the original Submission-to-Quote runner, built before the workbench
 * shell existed. Everything it did the run page does and more — the same
 * upload, the same shipped scenarios, plus the live pipeline board and the
 * per-agent turnaround as it happens.
 *
 * It is a redirect rather than a deletion because links to it exist in notes,
 * emails and somebody's bookmarks, and a dead link is worse than a moved one.
 * It is a redirect rather than a kept page because two screens doing one job
 * means half the audience is shown the one that was not maintained — this one
 * still wore the pre-workbench chrome, so anybody reaching it saw what looked
 * like a different product.
 *
 * `/underwriting/stq/kpi` is unaffected: cycle time is its own screen and is on
 * the command bar.
 */
export default function SupersededStqPage() {
  redirect("/underwriting/runs/new");
}

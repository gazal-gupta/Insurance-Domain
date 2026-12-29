// Outbound email — a broker request that actually reaches somebody, not just a
// row in the database.
//
// The *trigger* is code, matching the rule that shapes this whole layer: a
// document was asked for in buildBrokerRequest() (lib/.../stq/broker-loop.ts)
// because a required document is missing or a validation rule failed — never
// because a model judged the submission incomplete. This file only sends the
// email that decision already justified. A model may still be asked to draft
// covering prose elsewhere in the workbench; it is never asked whether to
// send.
//
// Provider: Resend (https://resend.com), over its plain HTTPS API — no SDK,
// so this has the same "one fetch call, one shape, degrades if unreachable"
// footprint as the LLM providers in llm.ts. Anything else (a corporate SMTP
// relay, Postmark, Brevo) can be added the same way this workbench added
// Groq: a second function returning the same result shape.

export interface EmailSendResult {
  sent: boolean;
  provider: "resend" | null;
  /** Set when sent === false. Never invented — either "not configured" or the provider's own message. */
  reason: string | null;
  /** The provider's own id for the message, when it gave one — for support requests, not for matching replies. */
  providerMessageId: string | null;
}

/** True only with a key present — mirrors isSupabaseConfigured()'s gate-before-touching-the-client shape. */
export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

/** The address a broker request's covering email is sent from, if fixed by the desk. */
function fromAddress(): string {
  return process.env.RESEND_FROM_EMAIL || "underwriting@resend.dev";
}

/**
 * Sends one plain-text email via Resend's REST API.
 *
 * Never throws. A failed or unconfigured send is a result the caller reports
 * on screen and in the record, the same way a compliance check that could not
 * run is reported rather than silently skipped — an email nobody sent must
 * never be recorded as one that went out.
 */
export async function sendEmail(params: {
  to: string;
  subject: string;
  text: string;
  /** Sent alongside the text; clients that cannot render it show the text. */
  html?: string;
}): Promise<EmailSendResult> {
  if (!isEmailConfigured()) {
    return { sent: false, provider: null, reason: "No email provider is configured (RESEND_API_KEY is unset).", providerMessageId: null };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress(),
        to: [params.to],
        subject: params.subject,
        text: params.text,
        ...(params.html ? { html: params.html } : {}),
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return { sent: false, provider: "resend", reason: `Resend ${res.status}: ${body || res.statusText}`, providerMessageId: null };
    }

    const data = (await res.json().catch(() => ({}))) as { id?: string };
    return { sent: true, provider: "resend", reason: null, providerMessageId: data.id ?? null };
  } catch (err) {
    return {
      sent: false,
      provider: "resend",
      reason: err instanceof Error ? err.message : "Resend was unreachable.",
      providerMessageId: null,
    };
  }
}

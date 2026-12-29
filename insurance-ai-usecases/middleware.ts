import { NextRequest, NextResponse } from "next/server";

// Demo password gate for every page and API route.
//
// This app has no user accounts, runs the database with the service-role key
// and spends paid model quota on every run, so an open URL would let anyone read
// every stored submission and burn the quota. HTTP Basic auth is the smallest
// control that closes that: the browser shows its own login prompt, nothing
// extra is stored, and it covers API calls as well as pages.
//
// It is a gate for a demo environment, not an identity system — one shared
// password, no per-user audit. That is stated wherever the deployment is shared.
//
// Configuration:
//   DEMO_PASSWORD  required in production; when unset there, every request is
//                  refused rather than served openly (fail closed)
//   DEMO_USERNAME  optional, defaults to "demo"
// Locally (next dev) with no DEMO_PASSWORD set, the gate is off so development
// is unaffected.

/**
 * Routes called by machines that cannot answer a browser login prompt. Each one
 * must carry its own authentication — the underwriting inbound-email webhook
 * checks UW_INBOUND_EMAIL_TOKEN itself and the claims one checks
 * CLAIMS_INBOUND_EMAIL_TOKEN, and both refuse every request in production when
 * their token is not set; the missing-documents API checks a per-caller bearer
 * token from UW_BROKER_API_TOKENS and refuses everything when none is set.
 * Nothing is exempted without that.
 */
const MACHINE_ROUTES = [
  "/api/underwriting-workbench/inbound-email",
  "/api/claim-workbench/nts/inbound-email",
  "/api/underwriting-workbench/stq/missing-documents",
];

/** Compares without exiting early, so response time does not leak how much matched. */
function constantTimeEqual(a: string, b: string): boolean {
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function challenge(message: string, status = 401): NextResponse {
  return new NextResponse(message, {
    status,
    headers: status === 401 ? { "WWW-Authenticate": 'Basic realm="ITC Insurance AI Workbench", charset="UTF-8"' } : {},
  });
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (MACHINE_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`))) {
    return NextResponse.next();
  }

  const password = process.env.DEMO_PASSWORD;
  const username = process.env.DEMO_USERNAME || "demo";

  if (!password) {
    if (process.env.NODE_ENV !== "production") return NextResponse.next();
    // A deployment that forgot the variable must not silently go public.
    return challenge("This deployment is not configured: DEMO_PASSWORD is not set.", 503);
  }

  const header = req.headers.get("authorization") ?? "";
  const [scheme, encoded] = header.split(" ");
  if (scheme?.toLowerCase() === "basic" && encoded) {
    let decoded = "";
    try {
      decoded = atob(encoded);
    } catch {
      return challenge("Authentication required.");
    }
    const sep = decoded.indexOf(":");
    if (sep !== -1) {
      const user = decoded.slice(0, sep);
      const pass = decoded.slice(sep + 1);
      // Evaluate both, so a wrong username takes as long as a wrong password.
      const userOk = constantTimeEqual(user, username);
      const passOk = constantTimeEqual(pass, password);
      if (userOk && passOk) return NextResponse.next();
    }
  }

  return challenge("Authentication required.");
}

export const config = {
  // Everything except Next's own static assets — pages and APIs are both gated.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

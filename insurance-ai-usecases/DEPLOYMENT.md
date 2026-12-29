# Deploying to Vercel

This deploys the Next.js workbenches — UC1 Claims, UC3 Fraud, UC4 Underwriting, UC5 Bordereaux and the evaluation
workbench — as one password-protected demo environment. UC2 Policy Q&A is a separate Python service and is **not**
part of this deployment.

## Before you share the link — read this

This is a demo environment, not a production system.

- **One shared password, no user accounts.** Anyone with the password sees every submission anyone has uploaded,
  and there is no per-user audit trail.
- **Uploaded documents are sent to a third-party model provider** — Groq for UC4, Google Gemini elsewhere. Tell
  anyone you share it with not to upload real client data unless the client has agreed to that. If that is a
  blocker, UC4 can be switched to local Ollama, where nothing leaves the machine — but that only works on a
  machine running Ollama, not on Vercel.
- **Model quota is shared.** A full UC4 run makes around nine model calls. UC4 now runs on **Groq**, whose free
  tier is measured in thousands of requests a day rather than twenty, so ordinary use no longer exhausts it —
  but it is still a shared limit across everyone using the link. UC5 and the eval layer still use Gemini, where
  roughly 20 requests a day per model applies.
- **Row-level security is off** in Supabase. The password gate is the only thing between the internet and the
  data.

## 1. Push to GitHub

The repo is `gazal-gupta/InsuranceAI_UseCases`. Make sure `main` is pushed. `.env.local` is gitignored and must
never be committed.

## 2. Create the Vercel project

1. Go to [vercel.com/new](https://vercel.com/new) and import `InsuranceAI_UseCases`.
2. Framework preset: **Next.js** (auto-detected). Root directory: **`/`** — all use cases share one app.
3. Leave the build command as `next build`. Don't deploy yet — add the environment variables first, otherwise the
   first deployment comes up refusing every request (which is the intended fail-closed behaviour, but confusing).

## 3. Environment variables

Project **Settings → Environment Variables**. `.env.example` lists every variable with notes.

| Variable | Value | Required |
|---|---|---|
| `DEMO_PASSWORD` | A strong password you share separately from the link | **Yes** — without it the site refuses all requests |
| `DEMO_USERNAME` | Defaults to `demo` | No |
| `NEXT_PUBLIC_SUPABASE_URL` | From `.env.local` | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | From `.env.local` | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | From `.env.local` — server-only | Yes |
| `GROQ_API_KEY` | From console.groq.com/keys | **Yes** for UC4 (its default provider) |
| `GROQ_MODEL_CHAIN` | Optional — override if a model name 404s | No |
| `GEMINI_API_KEY` | Needed for UC5, the eval layer, and if UC4 is switched to Gemini | Yes |
| `UC4_LLM_PROVIDER` | `groq` (or `gemini`) | Recommended — set it explicitly rather than relying on a default |
| `UC5_LLM_PROVIDER` | `gemini` | **Yes** — same reason |
| `LLM_PROVIDER` | `gemini` | Yes |
| `UW_INBOUND_EMAIL_TOKEN` | Long random string | Only if using email intake; without it the webhook refuses all mail |

Generate strong values locally with:

```bash
node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
```

## 4. Deploy and check

Click **Deploy**. Then check, in this order:

1. Opening the URL shows a browser login prompt. Wrong credentials give "Authentication required".
2. After logging in, `/underwriting` loads and the line list appears (proves Supabase is reachable).
3. Run one demo scenario end to end (proves Gemini is reachable and the provider variables are right).
4. Upload a small spreadsheet on `/underwriting/intake` (proves file parsing works in the serverless runtime).

## Known limits on Vercel

- **Function duration.** The UC4 pipeline takes around 75 seconds on Gemini, and routes declare
  `maxDuration = 300`. Vercel caps function duration by plan; if runs are cut off mid-pipeline, check the plan's
  limit under Project Settings → Functions.
- **Upload size.** Vercel limits request bodies to about 4.5MB, below the 10MB per-file cap the intake route
  enforces. Large surveys or loss runs will be rejected by the platform before reaching the app.
- **Ollama and UC2 are local-only.** The zero-cost local model path and the Policy Q&A service do not run on
  Vercel. The evaluation workbench's UC2 suite will fail there by design.
- **Supabase free projects pause when idle.** If the site loads but data calls fail, resume the project in the
  Supabase dashboard.

## Changing or revoking access

Change `DEMO_PASSWORD` in Vercel and **redeploy** — environment variable changes only take effect on a new
deployment. To take the site offline entirely, remove the deployment or unset `DEMO_PASSWORD` and redeploy
(the gate then refuses everything).

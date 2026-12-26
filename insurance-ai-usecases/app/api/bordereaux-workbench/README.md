# `/api/bordereaux-workbench` — UC5 routes

Spec: [`docs/UC5-bordereaux-spec.md`](../../../docs/UC5-bordereaux-spec.md).
**Phase 1 — prefix claimed. Routes are built in Phase 8.**

| Route | Job |
|---|---|
| `POST /process` | Full pipeline. NDJSON over a chunked response, one JSON object per pipeline event. Guard every enqueue with a `closed` flag set in the stream's `cancel()`, or a user navigating away mid-run crashes the route with `ERR_INVALID_STATE`. |
| `POST /profile` | Agent 2 + 3 only — profile the file and propose a column map, so the mapping-review gate can run before anything expensive |
| `POST /confirm-mapping` | Persist a human-confirmed mapping to `dab_column_mappings` for reuse next period |
| `POST /binder` | Parse a binding authority agreement into verified terms |
| `GET /binders/[id]/terms` | The parsed clause wording behind a citation — real document text, never model-generated |
| `GET /files/[id]/findings` | Findings for a processed file |
| `POST /chat` | Bordereaux copilot |

Phase 8 verifies `/process` from `scripts/verify-uc5.ts` **before any UI exists**, following
the UC4 build order — a pipeline that only works through a browser is a pipeline whose
failures are hard to see.

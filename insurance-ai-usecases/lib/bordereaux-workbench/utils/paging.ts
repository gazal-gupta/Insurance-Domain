// Reading a whole result set from Supabase.
//
// PostgREST caps a select at a server-side maximum — 1,000 rows by default on
// Supabase — and returns the first page with no error and no marker that more
// exist. A findings list that stops at 1,000 looks complete, which for a
// document alleging breaches is the worst way to be wrong: the reader cannot
// tell that anything is missing.
//
// So anything that must be complete is read in explicit pages until a short
// page comes back.

export const PAGE_SIZE = 1000;

export interface Page<T> {
  data: T[] | null;
  error: { message: string } | null;
}

/**
 * Fetches every row by asking for consecutive ranges.
 *
 * `fetchPage` receives an inclusive [from, to] pair, matching `.range(from, to)`.
 * It must apply a stable ORDER BY — without one, rows can repeat or go missing
 * between pages.
 *
 * Stops on the first short page. `maxRows` is a ceiling against a runaway loop,
 * and hitting it is reported as an error rather than returned as a result:
 * a silently capped list is the failure this function exists to prevent.
 */
export async function fetchAllPages<T>(
  fetchPage: (from: number, to: number) => PromiseLike<Page<T>>,
  opts: { pageSize?: number; maxRows?: number } = {}
): Promise<{ data: T[]; error: { message: string } | null }> {
  const pageSize = opts.pageSize ?? PAGE_SIZE;
  const maxRows = opts.maxRows ?? 250_000;
  const out: T[] = [];

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await fetchPage(from, from + pageSize - 1);
    if (error) return { data: out, error };
    const rows = data ?? [];
    for (const row of rows) out.push(row);
    if (rows.length < pageSize) return { data: out, error: null };
    if (out.length >= maxRows) {
      return {
        data: out,
        error: { message: `more than ${maxRows} rows — refusing to return a truncated list as if it were complete` },
      };
    }
  }
}

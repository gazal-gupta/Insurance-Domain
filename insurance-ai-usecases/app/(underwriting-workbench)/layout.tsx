/**
 * Scopes the workbench palette to UC4.
 *
 * The screens here use shadcn primitives — Button, Input, Card, Badge — whose
 * colours come from shadcn's own CSS variables, not from the `--wb-*` role
 * tokens the workbench is built on. So a page could pass every "no raw hex, no
 * stock Tailwind palette" check and still render a navy button on a warm
 * canvas, because the mismatch was in a layer below the classes.
 *
 * The fix is one mapping rather than a rewrite of every call site: this
 * attribute re-points shadcn's variables at the workbench's own values, in
 * `app/globals.css`. It is **scoped to this route group on purpose** — each use
 * case in this repo carries its own accent, and redefining the variables
 * globally would repaint UC1, UC3 and UC5 in UC4's colour.
 */
export default function UnderwritingWorkbenchLayout({ children }: { children: React.ReactNode }) {
  return <div data-workbench="underwriting">{children}</div>;
}

import type { ReactNode } from "react";

// The workbench page is a client component, and a client component cannot
// export `metadata` — so the title lives here instead. Without it the tab reads
// "Create Next App", which is how a demo ends up looking unfinished in a
// screenshot for no good reason.

export const metadata = {
  title: "Bordereaux Workbench (UC5) — Delegated Authority",
  description:
    "Checks a coverholder bordereau against the binding authority agreement that governs it, with every finding traceable to a source cell and a binder clause.",
};

export default function BordereauxLayout({ children }: { children: ReactNode }) {
  return children;
}

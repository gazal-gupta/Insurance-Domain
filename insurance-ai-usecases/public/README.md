# `public/` — files served at the site root

Anything here is served by Next.js at `/<filename>`, with **no build step and no
import**. It is read from this folder only: `public/` must sit beside
`package.json`. A `public/` folder anywhere else in the tree — inside a `demo/`
directory, for instance — is never looked at, and the only symptom is a 404 in
the network tab and a screen that silently falls back.

## The brand mark

The command rail shows the ITC Infotech logo. Drop the file in here under any
of these names and it will be found — they are tried in order, and the first
that loads wins (`components/workbench/shell.tsx`, `BRAND_MARK_SOURCES`):

```
itc-infotech-logo.svg
itc-infotech-logo.png
itc-infotech.svg
itc-infotech.png
logo.svg
logo.png
```

Several names rather than one because the failure this replaced was not a
missing file: the file was present and called `itc-infotech.png` while the app
asked for `itc-infotech-logo.png`. One character between a branded demo and a
blank rail, with nothing on screen to say which.

Prefer the SVG where you have it: the rail is 248px wide on a retina panel, and
this is the one piece of branding on every screen.

**It is not committed.** It is a company brand asset rather than source, and it
is not ours to redistribute from this repository. `npm run check` reports
whether one is present.

## Why the rail still looks right without it

`BrandMark` shows the wordmark until an image has actually loaded, rather than
loading an image and falling back on error — an `onError` fallback paints the
browser's broken-image glyph first, which is worse than no logo at all in front
of an audience.

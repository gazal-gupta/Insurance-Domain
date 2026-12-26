# Global insurance process flows and platform guide

Two interactive web apps for discussions with insurer leaders (CEO, COO, CTO, CDO, heads of underwriting, claims and finance). Download the folder and open the `.html` files in a browser. No server or install is needed.

## What is here

| Folder | What it covers |
|---|---|
| [`process-flows/index.html`](process-flows/index.html) | 281 end-to-end process flows across seven regions (India, Lloyd's, UK company market, GCC, US, Australia and New Zealand, global insurer group), drawn as swimlanes with actors, steps, exceptions and controls. Also: value chain maps, stakeholder briefings, CXO discussion guide, research library, value case calculator, benefits tracker, client pack, technology architecture (about 150 named systems in 11 layers), platform comparisons for UK, Lloyd's, US, GCC and ANZ, a six-region platform summary, group platform strategy options and a migration roadmap. |
| [`india-ecosystem/`](india-ecosystem/index.html) | The Indian insurance ecosystem: players and SWOT analysis, deep SWOTs for core platforms, platform comparison with module map, scoring calculator with charts, and an RFP question bank with scripted demos. Open `index.html`; the other pages link from its menu. |

## Group CTO pages in the process app

Open `process-flows/index.html`, then go to:

- `#plat-all`: which vendors have confirmed references in which of the six regions.
- `#plat-strategy`: four group platform strategies (one global core; global core plus regional specialists; regional choice with shared data; converge in phases) scored on eight weighted criteria.
- `#plat-roadmap`: migration waves by region for 2027 to 2031, driven by contract end dates and migration method, with four decision gates (G0 to G3) and timing warnings.

## How to read the evidence

- Facts are tagged **[certain]** (checked at source), **[likely]** (strong inference) or **[guessing]**.
- LinkedIn content is labelled as a vendor or practitioner post, not as evidence.
- Scores in the calculators and strategy pages are analyst judgement. Use them to frame a discussion, then replace them with reference calls, RFP answers and demo results.
- Facts are as of December 2026. Check dates and regulations before a client meeting.

## Source of truth and the live artifacts

This folder is the main copy. The two Claude artifacts are published copies of it:

- Process flows: https://claude.ai/artifact/GaT4Yy1vApYzyZsn1MjLhN
- Indian ecosystem: https://claude.ai/artifact/SDBQ9tB5R6G9rBHzjDgoBP

To change a page:

1. Edit the file in this folder and commit it.
2. Update the artifacts from the paths listed in [`artifacts.json`](artifacts.json), one entry per file.
3. Do not edit an artifact directly. A change made only there will be overwritten at the next update.

## Notes

- Changes you make on a page (weights, scores, roadmap settings) last only until the page is reloaded. The benefits tracker saves data only when the app runs as a Claude artifact.
- Some links point to the companion Claude artifacts. They open only for people who have access to them; the files in this folder work on their own.
- The process flows are platform-neutral. Vendor names appear only on the platform comparison and architecture pages.

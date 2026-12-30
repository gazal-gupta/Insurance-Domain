#!/usr/bin/env python3
"""Build guide.html from the section markdown.

The page is a public-facing overview *and* a progress tracker, so the section
list, subsection contents and exit checklists are read out of the markdown
rather than retyped — the tracker cannot drift from the guide it tracks.

    python3 build-guide-html.py                       # guide.html, relative links
    python3 build-guide-html.py --link-base URL --out PATH   # for publishing

Writes guide.html next to this script. Re-run it after adding or editing a
section; the counts in the hero update themselves.

    python3 build-guide-html.py --embed --link-base URL --out PATH
                                                      # publishing, sections embedded

EMBED. A published artifact cannot reach a private repository, so --embed
renders every section (and the README) into the page itself and adds an in-page
reader: routing (#r/NN/anchor), a contents rail, Mermaid diagrams, the exit
checklists wired to the same tracker, and full-text search. It needs
`pip install markdown-it-py`; the reader's CSS/JS/markup live in ./embed/.
The default build stays small and links to the .md files.

CANONICAL COUNTS. canonical_stats() is the one definition of every number the
README, CLAUDE.md and the page quote (see its docstring). `check-guide.py
--stats` prints it, and `check-guide.py` fails if CLAUDE.md disagrees with it.

LINKS. By default each card links to ./NN-slug.md, which resolves when the page
is opened from a clone of the repo. A *published artifact* is served from a
different origin where those files do not exist, so every "Read Section" link
would 404. Build the published copy with --link-base pointing at where the
markdown actually lives, e.g.

    --link-base https://github.com/OWNER/REPO/blob/BRANCH/docs/insurance-ai-learning-guide

Never commit the --link-base build as guide.html; it is a publishing artefact.
"""
import glob
import html
import importlib.util
import json
import os
import re
import urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))

# Set from --link-base. None => relative ./file links (clone / local use).
LINK_BASE = None
OUT_PATH = None
EMBED = False

# ── Editorial layer: what the extractor cannot know ────────────────────────────
# n: (short title, group, one-line promise)
META = {
    "01": ("Insurance Economics", "econ",
           "The combined ratio, the three levers, reserving and reinsurance — and the comparison that ends most prioritisation debates: a loss-ratio point is worth 6.67× an expense-ratio point."),
    "02": ("AI Product Strategy", "strategy",
           "The allocation model, the board narrative, and the kill list as a deliverable — because an unrecorded rejection comes back next quarter with a new name."),
    "03": ("Trust &amp; the Fear Barrier", "trust",
           "Why a product that works still does not ship. Fear is never generic; the accountability architecture is what answers it."),
    "04": ("Evaluation &amp; Assurance", "trust",
           "Gold sets, provenance, and what each kind of test set can and cannot prove. The launch gate you cannot ship without."),
    "05": ("Process &amp; Decision Intelligence", "strategy",
           "The evidence base that replaces workshop opinion — event logs, the one-meeting study scope, and the seven decisions that actually matter."),
    "06": ("AI Product Management", "product",
           "The canvas, the worked PRD, probabilistic acceptance criteria, human-AI interaction and Day 2. Where the PM path starts."),
    "07": ("Second-Order Effects", "strategy",
           "What happens after the thing works — to your competitors, your channel, your loss ratio, and the risk pool itself."),
    "08": ("The Frontier", "strategy",
           "Agentic insurance, the autonomy ladder, embedded insurance 2.0 — and a ranked position on 2030 you can defend out loud."),
    "09": ("AI Transformation", "change",
           "Maturity assessment, operating-model archetypes, four horizons, and the four causes of pilot purgatory."),
    "10": ("Economics &amp; Value Realisation", "econ",
           "Unit economics, the worked three-year case, and proving the AI caused it. Below ~36% adoption a product never covers its run rate, whatever the model scores."),
    "11": ("Strategic Anticipation", "strategy",
           "Where durable advantage sits once models commoditise — and anticipation as a method rather than a forecast."),
    "12": ("Consulting, GTM &amp; Executive Craft", "change",
           "The one-page storyline, pricing worked across six offers, and engagement management that survives contact with a client."),
    "13": ("Core Modernisation &amp; Platforms", "change",
           "All three positions on the legacy question, five platform archetypes and the trap each carries — and the fourth-party supply chain your diligence stopped short of."),
    "14": ("Failure, Exit &amp; Recovery", "trust",
           "Eleven failure levels, each with a different fallback. Pre-committed kill criteria, and the third-party exit a regulator expects to see."),
    "15": ("Lead Strategist Craft", "change",
           "The decision journal, the worked board paper, and regulatory consultations as the cheapest market shaping available."),
    "16": ("Reference — Security &amp; Fairness", "tech",
           "Four domains compressed, plus full treatments of AI security and fairness — the two that sit inside an at-target domain and are still genuine gaps."),
    "17": ("What Changed in AI Product Craft", "tech",
           "Context engineering, memory and the right to erasure, deprecation, the output SLA and mid-trajectory handoff — five disciplines that consolidated after the register was written."),
    "18": ("Process &amp; the Documentation Set", "product",
           "Eight stages with entry and exit criteria, three gates, and 37 documents each with an owner and a signer — plus the right-sizing rule that stops it becoming bureaucracy."),
    "19": ("Regulation — UK · Gulf · US", "trust",
           "Organised by unit of obligation: a named senior manager, a licence, or where the data sits. Twenty sourced claims and a worked decay warning."),
    "20": ("The Tool Stack", "product",
           "Only five of 37 artifacts need a system at all. Build, buy or neither; the selection runbook; the nine-item minimum viable stack."),
    "21": ("Life &amp; Health Economics", "econ",
           "Where the combined ratio does not apply. Profit by source, new business strain, and the US health MLR floor where claims savings are rebated rather than retained."),
    "22": ("Agentic AI Product Management", "tech",
           "The agent-or-not tree, authority scoping and the reversibility ladder — plus trajectory economics: cost is a distribution priced with a single number."),
    "23": ("Data Product Management", "tech",
           "The binding constraint moved. Classical ML needed clean rows; GenAI needs findable documents with rights attached — so “our data isn't ready” deserves the reply <em>ready for what?</em>"),
    "24": ("RAG &amp; Retrieval Design", "product",
           "Chunking, hybrid retrieval and designed abstention — and version certainty, the insurance-specific killer: a real citation to a wording that is no longer operative."),
    "25": ("The ML Layer", "product",
           "Confusion matrices with costs attached, calibration, experiment design — and data leakage, the defect that looks exactly like success."),
    "26": ("Regulation — APAC", "trust",
           "India, Singapore and Australia by regime maturity: being written, telegraphed, or already applying without ever saying “AI”."),
    "27": ("End to End — Agentic Claims", "endtoend",
           "One product taken through every discipline in order, with dates, signers and arithmetic: an agentic claims settlement service from notification to payment."),
    "28": ("How the Model Works", "tech",
           "Tokens, embeddings, attention, sampling and the diagnosis table — enough mechanism to tell a retrieval problem from a fine-tuning one, and to explain why temperature 0 is not determinism."),
    "29": ("Tools, MCP &amp; Integration", "tech",
           "A tool description is a prompt, not documentation. Tool contracts, the read/write split, MCP's three primitives, and why only scope limitation defends against a document that tries to instruct your agent."),
    "30": ("The PM's Build Stack", "product",
           "You direct; you do not type. The brief an agent cannot misread, permission tiers as guardrail practice, and the demo-to-production gap measured against the eight stages."),
    "31": ("The Engagement", "change",
           "Qualifying, scoping, delivering and leaving. The anti-ICP, an acceptance clause for a system with no correct state, refusing a paying customer, and days-to-same-outcome."),
    "32": ("Generalization", "change",
           "Config, service or product. The rule of three, and the inversion that kills platforms: teams configure the habits and hard-code the regulation."),
    "33": ("Document &amp; Multimodal AI", "product",
           "The layer beneath retrieval: OCR vs vision models, field-level confidence, the compound quality ceiling, and why damage assessment stops at estimate, never determination."),
    "34": ("Conversational &amp; Voice AI", "product",
           "Deflect, assist, automate. The voice stack's compounding error, vulnerability as an immediate transfer, and why containment rate rewards abandonment."),
    "35": ("The Model Families", "tech",
           "Matching the problem shape to the machinery: propensity is not uplift, a per-claim classifier cannot find a fraud ring, and lapse is survival, not classification."),
    "36": ("Model Risk Management", "trust",
           "The second line that can refuse your launch. The twelve validator questions, why a GenAI system breaks a conventional model inventory, and the ORSA sentence a board actually needs."),
    "37": ("AI-Ready Data Pipelines", "product",
           "Integrity, security and accessibility: replay, idempotency, the freshness a counterparty's process caps, and the derived-data test that says an embedding of a medical report is special-category data."),
    "38": ("The Reference Architecture", "tech",
           "Nine layers, two planes and three request paths — all converging on the deterministic decision service that most vendor diagrams omit. Plus the build sequence that puts evaluation first."),
    "39": ("Emerging Tech &amp; Sustainability", "strategy",
           "What AI converges with — telematics, geospatial, parametric, sensors — plus the risks it creates and the one uncomfortable finding: a successful prevention programme shrinks its own market."),
    "40": ("Enterprise Deployment Constraints", "change",
           "SaaS, VPC, on-premises, air-gapped — and why deployment model is a product decision made first, not an infrastructure decision made late. The security questionnaire, the ARB, and residency that covers inference."),
    "41": ("The Operating Rhythm", "change",
           "The only section whose subject is you. The absorption loop, the context-switching arithmetic, and the boundary applied to yourself: you may absorb work, you may never absorb a control."),
    "42": ("The Data Flywheel", "strategy",
           "Usage produces volume; only a capture mechanism produces labels. The label-generating event, the latency that governs everything, and why correction data makes a model better at the errors humans notice and no better at the ones they miss."),
    "43": ("The Practice Set", "product",
           "Twenty graded exercises — twelve on one constructed insurer, eight regional cases from the US to India — each with a four-level rubric. Where reading stops and evidence starts."),
    "44": ("The CXO FAQ", "change",
           "The routine questions nine executives actually ask, section by section, with the two-sentence answer and the number behind it. Plus the five answers that lose the room."),
    "45": ("The End-to-End Build Pipeline", "product",
           "Six lanes running in parallel, the four handoffs that fail, and the finding that the critical path is senior expert attention and the permission chain rather than the model."),
    "46": ("Choosing the Pattern", "strategy",
           "Is this an AI problem at all, and which kind? The master chain, a twelve-question diagnostic run in order, the data and process gates that come before any technique, thirteen patterns on one map, and the maximum-damage arithmetic that sets autonomy."),
    "49": ("What Insurers Have Actually Deployed", "strategy",
           "Real insurance AI in production, read the way a sceptical CFO reads it: AIG, Travelers, Hiscox, Aviva, Allianz, ICICI Lombard, Tokio Marine, Ping An and the vendor layer. How each works, what it reports, what the figure does not tell you, and the watch list of claims that did not verify."),
    "47": ("The Insurance Data Model", "tech",
           "The entities an AI product reads, decides on and leaves behind: party, product and coverage, risk, the policy lifecycle as a state machine, submission, claim, document and evidence, features, the decision record and telemetry. Identity, time and version are where it breaks."),
    "48": ("Ontology, Knowledge Graphs and Data Standards", "tech",
           "Where meaning lives and what crosses the boundary. Standard, canonical model, semantic layer, ontology and knowledge graph are five different jobs; when retrieval is enough, when a graph earns its cost, and where ACORD and the Lloyd's reporting standards sit."),
    "50": ("Specialty Submission-to-Quote", "endtoend",
           "The underwriting twin of Section 27: one Specialty product from the broker's email to a quote, with the arithmetic that decides it. Premium is not profit; the break-even loss ratio on the added business is the number the case omits. Read against the working UC4 and UC5 pipelines."),
    "51": ("Insurance-Specific Models", "tech",
           "Build, adapt or buy: a five-rung ladder from a prompted general model to a model trained from scratch; what TravelersLLM, EXL's insurance LLM and the INS-S1 research model actually report; the break-even arithmetic; ten questions to test a 'beats the general models' claim."),
    "52": ("The Use-Case Atlas", "strategy",
           "Forty rows across the value chain the guide had not indexed — distribution, product, servicing, finance, actuarial, reinsurance, fraud, life and health — each with its pattern chain, rung, lever, main risk and where it is taught. Generated from one CSV; maturity claimed only on cited evidence."),
    "53": ("Reinsurance and AI", "strategy",
           "The only line where the customer is another insurer. The two chairs, the treaty read as parameters and clauses, a worked layer recovery, accumulation, the evidence from reinsurers and brokers, and why a soft market changes the case."),
    "54": ("Reinsurance End to End", "endtoend",
           "The cedant's placement-to-recovery product: the event window worth millions once, the treaty record a named person confirms, a gold set that is not the settled recoveries, and the calendar the market sets."),
    "55": ("Process Atlas I: Prospect to Policy", "endtoend",
           "Quote-to-bind, commercial new business, servicing and renewal drawn as swimlanes, as-is and AI-enabled, with SIPOC, the value stream and a four-level ladder. The finding most maps produce: the waits, not the work, decide the case."),
    "56": ("Process Atlas II: Loss to Ledger", "endtoend",
           "The claim as a state machine; FNOL to settlement as a swimlane and a sequence; fraud at SIU capacity; recoveries nobody opens; credit control; complaints. Which transitions a model may propose and which commit money."),
    "57": ("Best Practice, Simple to Advanced", "strategy",
           "Twelve AI capabilities on one four-level ladder, with the gate between each rung, the business effect, the trap and the artefact that proves the level. Where the industry really is in November 2026, and why assurance must lead."),
    "58": ("The 8-Skill AI PM Stack", "strategy",
           "A widely shared eight-skill AI PM roadmap audited against the guide and refined for insurance: two skills added, evals made a spine, a process flow for each skill and a self-assessment you score from evidence."),
    "59": ("AI UX and Model Intuition", "product",
           "Nine review-screen patterns with the boundary in each, error-first usability testing, why no confidence percentage, the jagged-frontier map for insurance tasks and a 60-minute model probe."),
    "60": ("Prototyping, Cost and Reliability", "product",
           "The prototype ladder, cost per correct case, four SLOs and an error budget, which refusals to retry, fallback chains that audit who served, and a degraded mode that keeps the deterministic work."),
    "61": ("Lines of Business I: Personal Lines", "endtoend",
           "Motor, household, travel and pet walked from quote to renewal: the value-chain heat map, the £500m insurer by line, where each line loses its money, ranked use cases and the decision a model may never take in each."),
    "62": ("Lines of Business II: Commercial and Specialty", "endtoend",
           "SME, property, liability, marine, cyber, financial lines, construction and trade credit: where the lever moves from claims to underwriting, the long-tail evidence rule and the underwriter's signature."),
    "63": ("Lines of Business III: Life, Health and Benefits", "endtoend",
           "Protection, annuities and pension risk transfer, group risk and health drawn as process flows: which profit source each moves, when the result shows, and the approval-only rule for health authorisation."),
    "64": ("Requirements Gathering, Phase by Phase", "product",
           "Who to interview, what to ask and which fields to capture at every stage from intake to retirement; ten requirement types; one traceability matrix from source to test to Day-2 monitor; and a 36-template pack to copy."),
    "65": ("Field Lessons from AI Product Practitioners", "product",
           "Twelve lessons from public LinkedIn posts by people who shipped AI products, graded as self-reports, each with an action for insurance."),
}

GROUPS = [
    ("econ",     "Economics",      "t1", "What the money actually does",
     "Every downstream argument resolves to this arithmetic. Get it wrong and the rest is confident and unmoored."),
    ("product",  "Product",        "t2", "Building it, and owning it on Day 2",
     "From the canvas to the launch gate to the thing you still run three years later."),
    ("strategy", "Strategy",       "t3", "Deciding what should exist at all",
     "Why this and not the other thirty-nine — and the positions that get you invited back."),
    ("tech",     "Technology",     "t4", "Enough depth to decide well",
     "The technical ground a product leader must hold, each topic stopped where it becomes engineering."),
    ("trust",    "Trust &amp; Risk",   "t5", "Why it doesn't go live, and what happens when it breaks",
     "The half of the job that has nothing to do with model quality — permission, proof, failure and the rules where you operate."),
    ("change",   "Change &amp; Craft", "t6", "Landing it in an organisation that already exists",
     "Operating model, commercial craft, the legacy argument, and what a lead strategist does all day."),
    ("endtoend", "End to End",     "amber", "One product, run through all of it",
     "Every other section teaches a discipline. This one runs a single product through all of them, in order."),
]

OFFERS = [
    ("The 20-minute maturity read", "Diagnostic · free or lead-in",
     "Six questions that assess an insurer's AI maturity on <em>artifacts</em> rather than on ambition — what is written down, who signed it, and what gets shown at the gate.",
     "20 §20.7 · 09 §9.1", "A one-page maturity read the client keeps."),
    ("The claims-automation value audit", "Assessment · highest-value opening",
     "Their pilot reports a 70% cut in cost per claim. You show them the indemnity number sitting beside it, and that <strong>a 4.8% drift in average settled amount erases the whole case</strong>. Most programmes cannot answer whether it has drifted.",
     "27 §27.1 · 01 §1.3 · 10 §10.5", "A value model with the control-group design attached."),
    ("Regulatory readiness by region", "Assessment · recurring",
     "The same product, four markets, four different builds. Unit of obligation for UK, Gulf and US; regime maturity for India, Singapore and Australia — with the documentation delta priced per region.",
     "19 · 26 · 18 §18.2", "A per-region documentation delta and gap list."),
    ("Fourth-party supply chain review", "Assessment · compliance-driven",
     "Their diligence stopped at the vendor they contracted. CPS 230 and DORA reach past it. One question surfaces the whole chain: <em>which of your sub-processors can change without telling us?</em>",
     "13 §13.5.2 · 26 §26.3", "A completed supply chain register per material capability."),
    ("The kill-list workshop", "Facilitated session · half a day",
     "A portfolio review whose deliverable is what you decided <em>not</em> to build, and why. Uncomfortable, fast, and the single cheapest thing most AI programmes can do.",
     "02 §2.3 · 02 §2.4", "A ranked portfolio plus a recorded kill band."),
    ("Gold set design &amp; build", "Delivery · the one nobody else offers",
     "The asset that opens the launch gate, and the one most programmes discover they need eight weeks too late. Independently adjudicated, stratified, adversarial, and held in version control rather than a vendor account.",
     "04 §4.16 · 27 §27.5.2", "A versioned gold set the client owns outright."),
    ("Launch-gate readiness review", "Assurance · pre-deployment",
     "Walk the evidence pack before risk does. Is the boundary drawn, is below-threshold behaviour defined, are the kill criteria written and signed?",
     "18 Gate C · 04 §4.3.1 · 14 §14.3", "A gate verdict with the gaps ranked by what blocks launch."),
    ("The defense-drill masterclass", "Training · repeatable",
     "__N_DRILLS__ hostile questions, three ranked answers each, and a note on what loses the room. Run against a real leadership team before their board meeting, not after.",
     "Every section · __N_DRILLS__ drills", "A rehearsed leadership team and a drill bank they keep."),
    ("Board paper &amp; point-of-view writing", "Advisory · retained",
     "The one-page storyline, the worked board paper, and a defensible 2030 position. Ghost-written to survive a non-executive who reads carefully.",
     "15 §15.5 · 12 · 08 §8.9", "A board paper and a published point of view."),
]

STAT_OVERRIDES = {}


def load_sections():
    out = []
    for f in sorted(glob.glob(os.path.join(HERE, "[0-9]*.md"))):
        src = open(f, encoding="utf-8").read()
        lines = src.split("\n")
        n = os.path.basename(f)[:2]
        subs, checks, inck = [], [], False
        for l in lines:
            if re.match(r"^## \d+\.\d+ ", l):
                subs.append(clean(re.sub(r"\s*\*\(.*?\)\*", "", l[3:]).strip()))
            if l.startswith("## Exit checklist"):
                inck = True
                continue
            if inck and l.startswith("## "):
                inck = False
            if inck and l.startswith("- [ ] "):
                checks.append(clean(l[6:].strip()))
        short, group, blurb = META[n]
        out.append({
            "n": n, "file": os.path.basename(f), "title": short, "group": group,
            "blurb": blurb, "subs": subs, "checks": checks,
            "drills": len(re.findall(r"^### Drill \d+", src, re.M)),
            "words": count_words(src),
            "diag": src.count("```mermaid"),
        })
    return out


FENCE_RE = re.compile(r"^(`{3,}|~{3,})")


def count_words(src):
    """A word is a whitespace-delimited token containing a letter or digit,
    outside fenced code. Bare markup tokens (table pipes, rules, arrows, list
    dashes) are not words: counting them inflated earlier published figures by
    ~20%."""
    n, fence = 0, None
    for line in src.split("\n"):
        m = FENCE_RE.match(line)
        if m:
            fence = None if fence == m.group(1)[0] else (fence or m.group(1)[0])
            continue
        if fence:
            continue
        n += sum(1 for tok in line.split() if re.search(r"[^\W_]", tok))
    return n


def _instrument_count():
    """Rows of the README's instrument index -- the indexed, use-it artifacts."""
    try:
        src = open(os.path.join(HERE, "README.md"), encoding="utf-8").read()
    except OSError:
        return 0
    m = re.search(r"^## The instrument index\s*$(.*?)^## ", src, re.M | re.S)
    if not m:
        return 0
    rows = [l for l in m.group(1).split("\n") if l.startswith("|")]
    return sum(1 for l in rows if not re.match(r"^\|[\s:|-]+\|?$", l) and not l.startswith("| Instrument"))


def canonical_stats():
    """The single definition of every count the guide quotes.

    sections     files matching NN-*.md
    words        tokens containing a letter or digit, fenced code excluded
                 (rounded for prose to the nearest 1,000: words_rounded)
    diagrams     ```mermaid fences
    drills       '### Drill N' headings
    checkpoints  '- [ ]' items under '## Exit checklist' (what the tracker counts)
    instruments  rows of the README instrument index
    exercises    '## Exercise N' headings in section 43
    """
    secs = load_sections()
    ex43 = open(os.path.join(HERE, "43-the-practice-set.md"), encoding="utf-8").read()
    words = sum(x["words"] for x in secs)
    return {
        "sections": len(secs),
        "words": words,
        "words_rounded": int(round(words / 1000.0)) * 1000,
        "diagrams": sum(x["diag"] for x in secs),
        "drills": sum(x["drills"] for x in secs),
        "checkpoints": sum(len(x["checks"]) for x in secs),
        "instruments": _instrument_count(),
        "exercises": len(re.findall(r"^## Exercise \d+", ex43, re.M)),
    }


# ── embedding (--embed) ───────────────────────────────────────────────────────
def _checker():
    spec = importlib.util.spec_from_file_location("check_guide", os.path.join(HERE, "check-guide.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _repo_href(dest):
    """A link to a file that is not embedded (roadmap, programme docs, the other
    library). With --link-base it points at the repository; otherwise it stays
    relative, which is right for a clone."""
    rel = os.path.relpath(dest, HERE).replace(os.sep, "/")
    return f"{LINK_BASE.rstrip('/')}/{rel}" if LINK_BASE else rel


def render_doc(path, doc_id, checks_expected=None):
    """Markdown file -> (html, headings[[level, id, text]]).

    Heading ids are GitHub's own slugs prefixed 'h-', so every anchor the
    checker validates resolves identically inside the page."""
    from markdown_it import MarkdownIt
    chk = _checker()
    src = open(path, encoding="utf-8").read()

    lines, inck, k = [], False, 0
    for l in src.split("\n"):
        if l.startswith("## "):
            inck = l.startswith("## Exit checklist")
        if inck and l.startswith("- [ ] "):
            l = f"- \u27e6chk:{k}\u27e7 " + l[6:]
            k += 1
        lines.append(l)
    if checks_expected is not None:
        assert k == checks_expected, f"{doc_id}: {k} checklist items rendered, tracker expects {checks_expected}"

    md = MarkdownIt("commonmark", {"html": False}).enable(["table", "strikethrough"])
    default_fence = md.renderer.rules["fence"]

    def fence(tokens, idx, options, env):
        t = tokens[idx]
        if t.info.strip().split(" ")[:1] == ["mermaid"]:
            return '<pre class="mermaid">' + html.escape(t.content, quote=False) + "</pre>\n"
        return default_fence(tokens, idx, options, env)
    md.renderer.rules["fence"] = fence
    md.renderer.rules["table_open"] = lambda t, i, o, e: '<div class="tw"><table>\n'
    md.renderer.rules["table_close"] = lambda t, i, o, e: "</table></div>\n"

    tokens = md.parse("\n".join(lines))
    heads, seen = [], {}
    for i, t in enumerate(tokens):
        if t.type == "heading_open":
            inline = tokens[i + 1]
            sl = chk.slug(inline.content)
            n = seen.get(sl, 0)
            seen[sl] = n + 1
            sid = sl if n == 0 else f"{sl}-{n}"
            t.attrSet("id", "h-" + sid)
            text = "".join(c.content for c in (inline.children or []) if c.type in ("text", "code_inline"))
            heads.append([int(t.tag[1]), sid, text])
        if t.type != "inline":
            continue
        kids = t.children or []
        for j, c in enumerate(kids):
            if c.type != "link_open":
                continue
            href = c.attrGet("href") or ""
            label = kids[j + 1].content if j + 1 < len(kids) and kids[j + 1].type == "text" else ""
            if re.match(r"^[a-z][a-z0-9+.-]*:", href, re.I):
                c.attrSet("target", "_blank")
                c.attrSet("rel", "noopener noreferrer")
                continue
            ref, _, frag = href.partition("#")
            frag = urllib.parse.quote(urllib.parse.unquote(frag), safe="")
            if not ref:
                c.attrSet("href", f"#r/{doc_id}" + (f"/{frag}" if frag else ""))
                continue
            dest = os.path.normpath(os.path.join(HERE, urllib.parse.unquote(ref)))
            base = os.path.basename(dest)
            target = None
            if os.path.dirname(dest) == HERE:
                m = re.match(r"(\d\d)-.*\.md$", base)
                if m:
                    target = m.group(1)
                elif base == "README.md":
                    target = "README"
                else:
                    for cid, cfile, _ in COMPANIONS:
                        if base == cfile and os.path.exists(os.path.join(HERE, cfile)):
                            target = cid
            if target == "README" and not frag and label.strip() == "Learning Guide home":
                c.attrSet("href", "#home")
            elif target:
                c.attrSet("href", f"#r/{target}" + (f"/{frag}" if frag else ""))
            else:
                c.attrSet("href", _repo_href(dest) + ("#" + frag if frag else ""))
                c.attrSet("class", "repo")
                c.attrSet("target", "_blank")
                c.attrSet("rel", "noopener noreferrer")
                c.attrSet("title", "A file outside this page, in the repository")

    out = md.renderer.render(tokens, md.options, {})
    # hand-drawn diagrams are inlined: the published page is one file, and inline SVG follows its theme
    out = re.sub(r'<img src="(diagrams/[^"]+\.svg)"[^>]*>',
                 lambda m: open(os.path.join(os.path.dirname(os.path.abspath(__file__)), m[1]), encoding="utf-8").read(), out)
    out = re.sub(
        r"<li>\u27e6chk:(\d+)\u27e7 (.*?)</li>",
        lambda m: f'<li class="task"><label><input type="checkbox" class="rc" data-s="{doc_id}" data-i="{m.group(1)}"> <span>{m.group(2)}</span></label></li>',
        out, flags=re.S)
    assert "\u27e6" not in out, f"{doc_id}: unconverted checklist marker"
    assert "</script" not in out.lower(), f"{doc_id}: '</script' in rendered text"
    return out, heads


# Companion documents embedded beside the sections (id -> (file, title)); the reader
# treats them like the README: reachable by link and search, outside the 1..N chain.
COMPANIONS = [
    ("curriculum", "curriculum.md", "The curriculum — eighteen phases, two paces"),
    ("assets", "asset-index.md", "The asset index — assets, knowledge base, demos"),
    ("problems", "problem-statements.md", "The problem-statement matrix"),
    ("povs", "pov-outlines.md", "The ten executive POV outlines"),
    ("plan", "roadmap-gap-plan.md", "The gap plan and tracker"),
    ("templates", "requirements-templates.md", "The requirements template pack"),
]


def embed_payload(secs):
    """-> (html block of inert <script type=text/plain> docs + JSON meta, total bytes)."""
    docs = [(s["n"], os.path.join(HERE, s["file"]), s["title"], len(s["checks"])) for s in secs]
    docs.insert(0, ("README", os.path.join(HERE, "README.md"), "Guide index", None))
    for cid, cfile, ctitle in COMPANIONS:
        if os.path.exists(os.path.join(HERE, cfile)):
            docs.append((cid, os.path.join(HERE, cfile), ctitle, None))
    parts, meta = [], []
    for doc_id, path, title, nchk in docs:
        h, heads = render_doc(path, doc_id, nchk)
        parts.append(f'<script type="text/plain" id="doc-{doc_id}">{h}</script>')
        m = {"id": doc_id, "title": html.unescape(title), "heads": heads}
        if doc_id in ("README",) or doc_id in {c[0] for c in COMPANIONS}:
            m["companion"] = True
        meta.append(m)
    mj = json.dumps(meta, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    parts.append(f'<script type="application/json" id="docmeta">{mj}</script>')
    return "\n".join(parts)


def _embed_file(name):
    return open(os.path.join(HERE, "embed", name), encoding="utf-8").read()


def clean(t):
    """Markdown inline → safe HTML, keeping bold/italic/code."""
    t = html.escape(t, quote=False)
    t = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", t)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    t = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", t)
    return t


def build():
    secs = load_sections()
    st = canonical_stats()
    tot = {"sections": st["sections"], "words": st["words"], "diag": st["diagrams"],
           "drills": st["drills"], "checks": st["checkpoints"]}
    data = json.dumps(secs, ensure_ascii=False, separators=(",", ":"))

    groups_html = []
    for gid, glabel, gvar, ghead, gdesc in GROUPS:
        members = [s for s in secs if s["group"] == gid]
        cards = "\n".join(section_card(s, gvar) for s in members)
        groups_html.append(f"""
<section class="tier" id="{gid}"><div class="wrap">
  <div class="tier-head">
    <span class="tier-badge" style="background:var(--{gvar})">{glabel}</span>
    <h3>{ghead}</h3>
    <span class="span" data-groupstat="{gid}"></span>
  </div>
  <p class="tier-desc">{gdesc}</p>
  <div class="grid">
{cards}
  </div>
</div></section>""")

    offers_html = "\n".join(
        f"""    <div class="card offer" style="--tc:var(--t7)">
      <span class="pill">{kind}</span>
      <h4>{name}</h4>
      <p>{desc}</p>
      <div class="offer-meta"><span class="k">Draws on</span><span class="v">{draws}</span></div>
      <div class="offer-meta"><span class="k">They keep</span><span class="v">{keeps}</span></div>
    </div>""".replace("__N_DRILLS__", str(tot["drills"])) for name, kind, desc, draws, keeps in OFFERS)

    if EMBED:
        embed_css = _embed_file("embed.css")
        embed_html = _embed_file("embed.shell.html") + "\n" + embed_payload(secs)
        embed_js = "<script>\n" + _embed_file("embed.js") + "</script>"
        embed_note = ('<p class="embednote"><strong>Every section is inside this page.</strong> '
                      'Use <em>Read Section</em> on any card, or search the full text below. '
                      '<a href="#r/README">Guide index</a> — build order, instrument and drill indexes, change log. '
                      '<strong>Start here:</strong> <a href="#r/curriculum/0-start-here--and-how-to-keep-going">the curriculum</a> (day-by-day first five weeks, a log, how to resume). Also in this page: <a href="#r/curriculum">the curriculum</a> · <a href="#r/problems">the problem-statement matrix</a> · '
                      '<a href="#r/assets">the asset index</a> · <a href="#r/povs">POV outlines</a> · <a href="#r/plan">the gap tracker</a>.</p>')
    else:
        embed_css = embed_html = embed_js = embed_note = ""

    out = TEMPLATE.format(
        data=data, groups="\n".join(groups_html), offers=offers_html,
        n_sections=tot["sections"], n_words=f"{tot['words']/1000:.0f}k",
        n_diag=tot["diag"], n_drills=tot["drills"], n_checks=tot["checks"],
        words_long=f"{tot['words']:,}", n_instr=st["instruments"],
        embed_css=embed_css, embed_html=embed_html, embed_js=embed_js, embed_note=embed_note,
    )
    p = OUT_PATH or os.path.join(HERE, "guide.html")
    open(p, "w", encoding="utf-8").write(out)
    print(f"wrote {p} — {len(out)/1024:.0f} KB{' (sections embedded)' if EMBED else ''} · {tot['sections']} sections · "
          f"{tot['checks']} checklist items · {tot['drills']} drills")


def section_href(fname):
    """./file for local use; an absolute URL when --link-base is given; an
    in-page route when the sections are embedded."""
    if EMBED:
        return f"#r/{fname[:2]}"
    if LINK_BASE:
        return f"{LINK_BASE.rstrip('/')}/{fname}"
    return f"./{fname}"


def ext_attrs():
    """Open absolute links in a new tab so the tracker (and its ticks) stay put."""
    return ' target="_blank" rel="noopener noreferrer"' if LINK_BASE and not EMBED else ""


def section_card(s, gvar):
    subs = "".join(f"<li>{x}</li>" for x in s["subs"]) or "<li>See the section</li>"
    checks = "".join(
        f'<label class="chk"><input type="checkbox" data-s="{s["n"]}" data-i="{i}"><span>{c}</span></label>'
        for i, c in enumerate(s["checks"]))
    return f"""    <article class="card sec-card" id="s{s['n']}" data-sec="{s['n']}" style="--tc:var(--{gvar})">
      <div class="card-top">
        <div class="num">Section {s['n']}</div>
        <div class="ring" data-ring="{s['n']}"><span>0%</span></div>
      </div>
      <h4>{s['title']}</h4>
      <p>{s['blurb']}</p>
      <div class="meta">
        <span>{s['words']:,} words</span><span>{s['diag']} diagram{'s' if s['diag']!=1 else ''}</span>
        <span>{s['drills']} drill{'s' if s['drills']!=1 else ''}</span><span>{len(s['checks'])} checks</span>
      </div>
      <button class="expand" aria-expanded="false" aria-controls="d{s['n']}">
        <span class="lbl">What's in it</span><span class="car" aria-hidden="true">▾</span>
      </button>
      <div class="detail" id="d{s['n']}" hidden>
        <h5>Contents</h5>
        <ol class="subs">{subs}</ol>
        <h5>Exit checklist <span class="sub-note">— tick as you can do each one</span></h5>
        <div class="checks">{checks}</div>
        <a class="open" href="{section_href(s['file'])}"{ext_attrs()}>Read Section {s['n']} →</a>
      </div>
    </article>"""


TEMPLATE = r"""<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>Insurance AI Product &amp; Strategy Guide</title>
<style>
  :root{{
    --ground:#FAF8F5; --panel:#FFFFFF; --ink:#191F2B; --muted:#5C6675;
    --line:#E7E1D8; --accent:#0E7C86; --accent-soft:#0e7c8618; --amber:#B9722A;
    --amber-soft:#b9722a14; --track:#EDE7DE;
    --shadow:0 1px 2px rgba(20,25,35,.04),0 8px 24px rgba(20,25,35,.06);
    --t1:#0E7C86;--t2:#2F6BB0;--t3:#6A5AB0;--t4:#B04A6E;--t5:#B9722A;--t6:#5C8A3A;--t7:#0E8A6E;--t8:#8A6A2E;
    --maxw:1180px;
  }}
  @media (prefers-color-scheme:dark){{
    :root:not([data-theme="light"]){{
      --ground:#0F1218; --panel:#171B24; --ink:#E9EBEF; --muted:#98A2B3;
      --line:#282E3A; --accent:#3FB4BE; --accent-soft:#3fb4be1f; --amber:#E0A45C;
      --amber-soft:#e0a45c1a; --track:#242A36;
      --shadow:0 1px 2px rgba(0,0,0,.3),0 10px 30px rgba(0,0,0,.35);
      --t1:#3FB4BE;--t2:#6FA0DA;--t3:#9C8CE0;--t4:#DE7E9E;--t5:#E0A45C;--t6:#8FC062;--t7:#43C0A0;--t8:#C6A667;
    }}
  }}
  :root[data-theme="light"]{{
    --ground:#FAF8F5; --panel:#FFFFFF; --ink:#191F2B; --muted:#5C6675; --line:#E7E1D8;
    --accent:#0E7C86; --accent-soft:#0e7c8618; --amber:#B9722A; --amber-soft:#b9722a14; --track:#EDE7DE;
    --shadow:0 1px 2px rgba(20,25,35,.04),0 8px 24px rgba(20,25,35,.06);
    --t1:#0E7C86;--t2:#2F6BB0;--t3:#6A5AB0;--t4:#B04A6E;--t5:#B9722A;--t6:#5C8A3A;--t7:#0E8A6E;--t8:#8A6A2E;
  }}
  :root[data-theme="dark"]{{
    --ground:#0F1218; --panel:#171B24; --ink:#E9EBEF; --muted:#98A2B3; --line:#282E3A;
    --accent:#3FB4BE; --accent-soft:#3fb4be1f; --amber:#E0A45C; --amber-soft:#e0a45c1a; --track:#242A36;
    --shadow:0 1px 2px rgba(0,0,0,.3),0 10px 30px rgba(0,0,0,.35);
    --t1:#3FB4BE;--t2:#6FA0DA;--t3:#9C8CE0;--t4:#DE7E9E;--t5:#E0A45C;--t6:#8FC062;--t7:#43C0A0;--t8:#C6A667;
  }}
  *{{box-sizing:border-box}}
  body{{margin:0;background:var(--ground);color:var(--ink);
    font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
    line-height:1.55;-webkit-font-smoothing:antialiased;overflow-x:hidden}}
  a{{color:inherit;text-decoration:none}}
  :focus-visible{{outline:2px solid var(--accent);outline-offset:3px;border-radius:8px}}
  .wrap{{max-width:var(--maxw);margin:0 auto;padding:0 20px}}

  nav.top{{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--ground) 90%,transparent);
    backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}}
  nav.top .wrap{{display:flex;align-items:center;gap:10px;height:54px;overflow-x:auto;white-space:nowrap}}
  nav.top .brand{{font-weight:700;letter-spacing:-.01em;margin-right:4px;flex:none}}
  nav.top a{{color:var(--muted);font-size:13px;font-weight:600;padding:5px 9px;border-radius:7px;flex:none}}
  nav.top a:hover{{color:var(--ink);background:var(--accent-soft)}}
  .navprog{{margin-left:auto;display:flex;align-items:center;gap:9px;flex:none;padding-left:14px}}
  .navprog .bar{{width:104px;height:6px;border-radius:99px;background:var(--track);overflow:hidden}}
  .navprog .bar i{{display:block;height:100%;width:0;background:var(--accent);border-radius:99px;transition:width .3s ease}}
  button.theme{{font:inherit;font-size:12px;font-weight:700;line-height:1;color:var(--muted);background:none;border:1px solid var(--line);
    border-radius:8px;min-width:50px;height:30px;padding:0 9px;cursor:pointer;flex:none;margin-left:4px}}
  @media (max-width:620px){{button.theme{{position:sticky;right:0;background:var(--ground)}}}}
  button.theme:hover{{color:var(--ink);border-color:var(--accent)}}
  .navprog .pct{{font-size:12px;font-weight:700;color:var(--accent);font-variant-numeric:tabular-nums;min-width:34px}}

  header.hero{{padding:58px 0 34px;border-bottom:1px solid var(--line)}}
  h1{{font-size:clamp(30px,5vw,52px);line-height:1.05;letter-spacing:-.02em;margin:.4em 0 .3em;text-wrap:balance;font-weight:700}}
  .lede{{font-size:clamp(16px,2.1vw,20px);color:var(--muted);max-width:68ch}}
  .thesis{{margin-top:18px;padding:14px 18px;border:1px solid var(--line);background:var(--panel);
    border-radius:0 10px 10px 0;box-shadow:var(--shadow);max-width:72ch;font-size:15px}}
  .stats{{display:flex;flex-wrap:wrap;gap:26px;margin-top:26px}}
  .stat .n{{font-size:30px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--accent)}}
  .stat .l{{font-size:12px;color:var(--muted)}}

  section.pad{{padding:38px 0}}
  .intro{{margin:-8px 0 20px;max-width:64ch}}
  .dg{{display:block;width:100%;max-width:480px;height:auto}}
  .dg rect{{fill:var(--panel);stroke:var(--muted);stroke-width:1}}
  .dg .focal rect{{fill:var(--ground);stroke:var(--accent);stroke-width:2}}
  .dg .end rect{{fill:var(--ground)}}
  .dg .ln{{fill:none;stroke:var(--muted);stroke-width:1}} .dg .back{{stroke-dasharray:4 3}} .dg .head{{fill:var(--muted)}}
  .dg text{{fill:var(--ink);text-anchor:middle}}
  .dg .t{{font-size:17px;font-weight:700}} .dg .d{{font-size:14px;fill:var(--muted)}}
  .dg .tag{{font:12px ui-monospace,Menlo,monospace;fill:var(--muted);text-anchor:start}}
  .chain{{list-style:none;counter-reset:c;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}}
  .chain li{{counter-increment:c;border:1px solid var(--line);border-radius:8px;background:var(--panel);padding:14px 16px;display:flex;flex-direction:column;gap:4px}}
  .chain li::before{{content:counter(c);font:12px ui-monospace,Menlo,monospace;color:var(--muted)}}
  .chain span{{font-size:14px;color:var(--muted)}}
  .chain .go{{display:flex;gap:4px;margin-top:auto}} .chain .go a{{padding:6px 8px 6px 0;min-width:32px}}
  h2.sec{{font-size:13px;color:var(--muted);font-weight:700;margin:0 0 16px}}
  .ladder{{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}}
  .rung{{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px 16px;box-shadow:var(--shadow)}}
  .rung b{{display:block;font-size:15px}}.rung span{{color:var(--muted);font-size:13px}}
  .rung .lv{{font-size:12px;font-weight:700;color:var(--accent);letter-spacing:.06em}}

  /* tracker dashboard */
  .dash{{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:20px 22px;box-shadow:var(--shadow)}}
  .dash-top{{display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between}}
  .dash-fig{{display:flex;align-items:baseline;gap:10px}}
  .dash-fig .big{{font-size:40px;font-weight:700;letter-spacing:-.03em;color:var(--accent);font-variant-numeric:tabular-nums;line-height:1}}
  .dash-fig .cap{{color:var(--muted);font-size:13.5px;max-width:34ch}}
  .dash-actions{{display:flex;gap:8px;flex-wrap:wrap}}
  button.btn{{font:inherit;font-size:13px;font-weight:700;color:var(--ink);background:var(--panel);
    border:1px solid var(--line);border-radius:9px;padding:8px 13px;cursor:pointer}}
  button.btn:hover{{background:var(--accent-soft);border-color:var(--accent)}}
  .gbars{{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:20px}}
  .gbar b{{display:block;font-size:13px;font-weight:700;margin-bottom:5px}}
  .gbar .bar{{height:8px;border-radius:99px;background:var(--track);overflow:hidden}}
  .gbar .bar i{{display:block;height:100%;width:0;border-radius:99px;transition:width .3s ease}}
  .gbar .c{{font-size:12px;color:var(--muted);margin-top:4px;font-variant-numeric:tabular-nums}}
  .saved{{font-size:12.5px;color:var(--muted);margin-top:14px}}

  /* filter */
  .filter{{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 18px}}
  .filter input{{font:inherit;font-size:14px;color:var(--ink);background:var(--panel);border:1px solid var(--line);
    border-radius:9px;padding:9px 12px;min-width:230px;flex:1 1 230px;max-width:340px}}
  .chip{{font-size:12.5px;font-weight:700;color:var(--muted);background:var(--panel);border:1px solid var(--line);
    border-radius:99px;padding:6px 12px;cursor:pointer}}
  .chip[aria-pressed="true"]{{color:#fff;background:var(--accent);border-color:var(--accent)}}

  .tier{{padding:32px 0;border-top:1px solid var(--line)}}
  .tier[hidden]{{display:none}}
  .tier-head{{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:4px}}
  .tier-badge{{font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;color:#fff}}
  .tier-head h3{{font-size:clamp(20px,2.6vw,26px);margin:0;letter-spacing:-.01em;font-weight:700}}
  .tier-head .span{{color:var(--muted);font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}}
  .tier-desc{{color:var(--muted);font-size:14.5px;max-width:80ch;margin:8px 0 20px}}
  .grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px;align-items:start}}
  .card{{position:relative;background:var(--panel);border:1px solid var(--line);
    border-radius:12px;padding:16px 16px 15px;box-shadow:var(--shadow)}}
  .card[hidden]{{display:none}}
  .sec-card.done{{border-color:var(--accent);}}
  .card-top{{display:flex;align-items:center;justify-content:space-between;gap:10px}}
  .card .num{{font-variant-numeric:tabular-nums;font-weight:700;font-size:13px;color:var(--tc,var(--muted));letter-spacing:.02em}}
  .card h4{{margin:3px 0 7px;font-size:17px;line-height:1.25;letter-spacing:-.01em;font-weight:700}}
  .card p{{margin:0;font-size:13.5px;color:var(--muted);line-height:1.5}}
  .ring{{font-size:12px;font-weight:700;color:var(--muted);background:var(--track);
    border-radius:99px;padding:3px 9px;font-variant-numeric:tabular-nums;flex:none}}
  .ring.on{{background:var(--accent-soft);color:var(--accent)}}
  .ring.full{{background:var(--accent);color:#fff}}
  .meta{{display:flex;flex-wrap:wrap;gap:5px 12px;margin-top:11px;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}}
  .meta span{{position:relative}}
  .meta span+span::before{{content:"·";position:absolute;left:-8px;color:var(--line)}}
  button.expand{{margin-top:12px;width:100%;display:flex;align-items:center;justify-content:space-between;
    font:inherit;font-size:13px;font-weight:700;color:var(--accent);background:var(--accent-soft);
    border:0;border-radius:9px;padding:9px 12px;cursor:pointer}}
  button.expand .car{{transition:transform .18s ease}}
  button.expand[aria-expanded="true"] .car{{transform:rotate(180deg)}}
  .detail{{margin-top:14px;border-top:1px solid var(--line);padding-top:14px}}
  .detail h5{{margin:0 0 8px;font-size:12px;color:var(--muted);font-weight:700}}
  .detail h5+.checks,.detail h5.mt{{margin-top:0}}
  .detail h5.mt{{margin-top:16px}}
  .sub-note{{text-transform:none;letter-spacing:0;font-weight:600;color:var(--muted)}}
  ol.subs{{margin:0 0 16px;padding-left:20px;font-size:13px;color:var(--muted);line-height:1.6}}
  ol.subs li{{margin-bottom:2px}}
  .checks{{display:flex;flex-direction:column;gap:7px}}
  label.chk{{display:flex;gap:9px;align-items:flex-start;font-size:13px;line-height:1.45;cursor:pointer;color:var(--ink)}}
  label.chk input{{margin:3px 0 0;accent-color:var(--accent);flex:none;width:15px;height:15px;cursor:pointer}}
  label.chk input:checked+span{{color:var(--muted);text-decoration:line-through;text-decoration-color:var(--line)}}
  a.open{{display:inline-block;margin-top:14px;font-size:13px;font-weight:700;color:var(--accent)}}
  a.open:hover{{text-decoration:underline}}

  .pill{{display:inline-block;font-size:12px;font-weight:700;color:var(--accent);
    background:var(--accent-soft);padding:3px 8px;border-radius:999px;margin-bottom:8px}}
  .paths{{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px}}
  .path{{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:18px;box-shadow:var(--shadow)}}
  .path h4{{margin:6px 0 8px;font-size:17px;font-weight:700;letter-spacing:-.01em}}
  .path p{{margin:0 0 12px;color:var(--muted);font-size:13.5px}}
  .seq{{display:flex;flex-wrap:wrap;gap:6px;align-items:center}}
  .seq a{{font-variant-numeric:tabular-nums;font-size:12.5px;font-weight:700;color:#fff;background:var(--accent);
    padding:3px 9px;border-radius:7px}}
  .seq a:hover{{opacity:.85}}
  .seq i{{color:var(--muted);font-style:normal;font-size:12px}}
  .offer .offer-meta{{display:flex;gap:8px;margin-top:9px;font-size:12.5px;line-height:1.45}}
  .offer .k{{color:var(--muted);font-weight:700;flex:none;min-width:66px}}
  .offer .v{{color:var(--ink)}}
  .warn{{background:var(--panel);border:1px solid var(--line);
    border-radius:0 12px 12px 0;padding:18px 20px;box-shadow:var(--shadow);max-width:78ch}}
  .warn strong{{color:var(--amber)}}
  .grades{{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:16px}}
  .grade{{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:13px 15px;box-shadow:var(--shadow)}}
  .grade b{{display:block;font-size:13px;color:var(--accent)}}
  .grade span{{color:var(--muted);font-size:13px}}
  .grade.d b{{color:var(--amber)}}
  footer{{border-top:1px solid var(--line);padding:30px 0 60px;color:var(--muted);font-size:13px}}
  .note{{color:var(--muted);font-size:13px;margin-top:10px}}
  code{{background:var(--accent-soft);padding:1px 6px;border-radius:5px;font-size:.9em}}
  @media (prefers-reduced-motion:reduce){{*{{transition:none!important}}}}
  @media (max-width:620px){{header.hero{{padding:40px 0 26px}}.stats{{gap:18px}}.navprog .bar{{display:none}}nav.top .brand{{display:none}}}}
{embed_css}
</style>

<nav class="top"><div class="wrap">
  <span class="brand">Insurance AI · Product &amp; Strategy</span>
  <a href="#paths">Start here</a><a href="#chain">By process</a><a href="#tracker">Progress</a><a href="#sections">Sections</a>
  <a href="#offers">Engagements</a><a href="#grading">Grading</a>
  <span class="navprog" title="Your progress through the exit checklists">
    <span class="bar"><i id="navbar"></i></span><span class="pct" id="navpct">0%</span>
  </span>
  <button class="theme" id="theme" type="button" aria-label="Colour theme: system">Auto</button>
</div></nav>

<div id="home">
<header class="hero"><div class="wrap">
  <h1>Insurance AI Product &amp; Strategy Guide</h1>
  <p class="lede">Learn to run an AI product in insurance: build it, keep it working after launch, and decide which ones should never be built. Written for <strong>AI product managers</strong> and <strong>AI strategy leaders</strong>.</p>
  <div class="stats">
    <div class="stat"><div class="n">{n_sections}</div><div class="l">Sections</div></div>
    <div class="stat"><div class="n">{n_words}</div><div class="l">Words</div></div>
    <div class="stat"><div class="n">{n_diag}</div><div class="l">Diagrams</div></div>
    <div class="stat"><div class="n">{n_instr}</div><div class="l">Tools and templates</div></div>
    <div class="stat"><div class="n">{n_drills}</div><div class="l">Practice drills</div></div>
  </div>
</div></header>

<section class="pad" id="idea"><div class="wrap">
  <h2 class="sec">The one idea behind every section</h2>
  <p class="intro">Each section asks: <strong>what may the AI model suggest, and what may only code or a person decide?</strong></p>
  <svg class="dg" viewBox="0 0 480 392" role="img" aria-labelledby="idea-title idea-desc">
    <title id="idea-title">Who decides what</title>
    <desc id="idea-desc">The model proposes, code checks it and returns failures to the model, a named person signs off, then the customer gets the answer.</desc>
    <defs><marker id="dg-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path class="head" d="M0 0L8 4L0 8z"/></marker></defs>
    <path class="ln" d="M216 72V112" marker-end="url(#dg-a)"/>
    <path class="ln" d="M216 176V224" marker-end="url(#dg-a)"/>
    <path class="ln" d="M216 288V320" marker-end="url(#dg-a)"/>
    <path class="ln back" d="M376 144H416Q424 144 424 136V48Q424 40 416 40H376" marker-end="url(#dg-a)"/>
    <text class="tag" x="436" y="96">FAILS</text>
    <text class="tag" x="228" y="204">PASSES</text>
    <g><rect x="56" y="8" width="320" height="64" rx="8"/><text class="t" x="216" y="36">The model proposes</text><text class="d" x="216" y="58">reads, drafts, scores, recommends</text></g>
    <g class="focal"><rect x="56" y="112" width="320" height="64" rx="8"/><text class="t" x="216" y="140">Code checks and decides</text><text class="d" x="216" y="162">rules, limits, prices, payments</text></g>
    <g><rect x="56" y="224" width="320" height="64" rx="8"/><text class="t" x="216" y="252">A named person signs off</text><text class="d" x="216" y="274">accountable for what is sent</text></g>
    <g class="end"><rect x="56" y="320" width="320" height="64" rx="32"/><text class="t" x="216" y="348">The customer gets the answer</text><text class="d" x="216" y="370">and the record shows who decided</text></g>
  </svg>
</div></section>

<section class="tier" id="paths"><div class="wrap">
  <div class="tier-head"><span class="tier-badge" style="background:var(--accent)">Start here</span><h3>Pick your path</h3></div>
  <p class="tier-desc">You don't need to read all of it. Choose the line that sounds like you and follow the section numbers.</p>
  <div class="paths">
    <div class="path">
      <span class="pill">Path A</span><h4>The AI Product Manager</h4>
      <p>You own a product, or you are about to. The question is <em>“how do we build this well, and own it on Day 2?”</em></p>
      <div class="seq"><a href="#s06">06</a><i>→</i><a href="#s18">18</a><i>→</i><a href="#s20">20</a><i>→</i><a href="#s04">04</a><i>→</i><a href="#s01">01</a><i>→</i><a href="#s03">03</a><i>→</i><a href="#s14">14</a></div>
      <p class="note">Then run <strong>27</strong> end to end. If you only have time for two sections, read 06 and 27.</p>
    </div>
    <div class="path">
      <span class="pill">Path B</span><h4>The AI Strategic Leader</h4>
      <p>You decide what gets built. The question is <em>“why build this one and not the others?”</em></p>
      <div class="seq"><a href="#s01">01</a><i>→</i><a href="#s02">02</a><i>→</i><a href="#s05">05</a><i>→</i><a href="#s09">09</a><i>→</i><a href="#s07">07</a><i>→</i><a href="#s15">15</a></div>
      <p class="note">Then 12 to convert it, 03 for why nothing moves, and 19 or 26 for the rules where you operate.</p>
    </div>
    <div class="path">
      <span class="pill">Path C</span><h4>“I have a meeting tomorrow”</h4>
      <p>Twenty-one meetings, each mapped to the two or three subsections that answer it — and the drill to rehearse.</p>
      <div class="seq"><i>CFO · CRO · Chief Actuary · CIO · CDO · board · claims floor · security review · procurement · APAC entry · the launch gate</i></div>
      <p class="note">Read the drill last. It is the version of the argument that survives someone pushing back.</p>
    </div>
  </div>
</div></section>

<section class="pad" id="chain"><div class="wrap">
  <h2 class="sec">Find your part of the insurance process</h2>
  <p class="intro">Follow a policy from first quote to reinsurance. Each step links to the sections that map it.</p>
  <ol class="chain">
    <li><b>Quote and sell</b><span>A customer or broker asks for cover.</span><span class="go"><a href="#s55">§55</a><a href="#s61">§61</a><a href="#s62">§62</a></span></li>
    <li><b>Underwrite and price</b><span>Decide whether to take the risk, and at what price.</span><span class="go"><a href="#s55">§55</a><a href="#s50">§50</a></span></li>
    <li><b>Look after the policy</b><span>Changes, documents, cancellations, renewal.</span><span class="go"><a href="#s55">§55</a><a href="#s34">§34</a></span></li>
    <li><b>Handle the claim</b><span>From first notice to settlement.</span><span class="go"><a href="#s56">§56</a><a href="#s27">§27</a></span></li>
    <li><b>Check for fraud</b><span>Spot it, then refer it to investigators.</span><span class="go"><a href="#s56">§56</a></span></li>
    <li><b>Collect and reconcile</b><span>Premiums, bordereaux and recoveries.</span><span class="go"><a href="#s56">§56</a></span></li>
    <li><b>Handle complaints</b><span>Including customers who are vulnerable.</span><span class="go"><a href="#s56">§56</a></span></li>
    <li><b>Reinsure</b><span>Pass part of the risk on, then recover it.</span><span class="go"><a href="#s53">§53</a><a href="#s54">§54</a></span></li>
  </ol>
  <p class="note">Life, health and benefits work differently: see <a href="#s63">§63</a>.</p>
</div></section>

<section class="pad"><div class="wrap">
  <h2 class="sec">Four levels of knowing it (every checklist item is marked L1 to L4)</h2>
  <div class="ladder">
    <div class="rung"><div class="lv">L1</div><b>Explain</b><span>Explain it on a whiteboard in three minutes, without jargon.</span></div>
    <div class="rung"><div class="lv">L2</div><b>Apply</b><span>Use the tool on a real problem and show the result.</span></div>
    <div class="rung"><div class="lv">L3</div><b>Advise</b><span>Advise a client: what it is worth and what it costs.</span></div>
    <div class="rung"><div class="lv">L4</div><b>Defend</b><span>Answer a hard challenge with three ranked options.</span></div>
  </div>
</div></section>

<section class="pad" id="tracker"><div class="wrap">
  <h2 class="sec">Your progress</h2>
  <div class="dash">
    <div class="dash-top">
      <div class="dash-fig">
        <span class="big" id="bigpct">0%</span>
        <span class="cap"><strong id="bigcount">0 of {n_checks}</strong> checkpoints ticked across <span id="bigsecs">0</span> of {n_sections} sections. Tick a box only when you could do it in front of someone.</span>
      </div>
      <div class="dash-actions">
        <button class="btn" id="expandAll">Expand all</button>
        <button class="btn" id="collapseAll">Collapse all</button>
        <button class="btn" id="reset">Reset progress</button>
      </div>
    </div>
    <div class="gbars" id="gbars"></div>
    <p class="saved" id="saved">Progress is saved in this browser only — nothing is uploaded, and clearing site data clears it.</p>
  </div>
</div></section>

<section class="pad" id="sections"><div class="wrap">
  <h2 class="sec">Every section, and what is in it</h2>
  {embed_note}
  <p class="intro">Read in any order: open the section that matches your problem. Search also looks inside every section.</p>
  <div class="filter">
    <input type="search" id="q" placeholder="Search sections, contents, checkpoints…" aria-label="Search the guide">
    <button class="chip" data-g="all" aria-pressed="true">All</button>
    <button class="chip" data-g="econ" aria-pressed="false">Economics</button>
    <button class="chip" data-g="product" aria-pressed="false">Product</button>
    <button class="chip" data-g="strategy" aria-pressed="false">Strategy</button>
    <button class="chip" data-g="tech" aria-pressed="false">Technology</button>
    <button class="chip" data-g="trust" aria-pressed="false">Trust &amp; Risk</button>
    <button class="chip" data-g="change" aria-pressed="false">Change</button>
    <button class="chip" data-g="endtoend" aria-pressed="false">End to end</button>
  </div>
  <p class="note" id="noresult" hidden>Nothing matches that. <button class="btn" id="clearq">Clear the search</button></p>
</div></section>

<main>
{groups}

<section class="tier" id="offers"><div class="wrap">
  <div class="tier-head"><span class="tier-badge" style="background:var(--t7)">Engagements</span><h3>Nine things this turns into</h3><span class="span">What a client buys, and what they keep</span></div>
  <p class="tier-desc">A guide is not an offer. Each of these is a scoped piece of work drawn from named sections, with a deliverable the client owns afterwards — which is what separates advice from a slide.</p>
  <div class="grid">
{offers}
  </div>
  <p class="note" style="margin-top:16px"><strong>The one to lead with is the value audit.</strong> Most claims-automation programmes cannot answer what their average settled amount is doing against a control group — and the conversation that follows reframes a project everyone believed was about cost into one about indemnity, which is where the money actually is.</p>
</div></section>

<section class="tier" id="grading"><div class="wrap">
  <div class="tier-head"><span class="tier-badge" style="background:var(--amber)">Grading</span><h3>How claims are graded, and what that costs</h3></div>
  <p class="tier-desc">Every claim is measured, sourced, or labelled an assumption — and where the most useful content is the least sourced, the ledgers say so rather than hoping you won't check.</p>
  <div class="warn">
    <strong>⚠ Before quoting any of this.</strong> Almost no external claim in this guide is grade A. It was written in an environment whose egress proxy blocked every consulting-firm, regulator, law-firm and vendor domain, so <strong>nearly nothing was read at primary source</strong>. The one exception is the MCP specification release notes (§29.4.3), read at the protocol's own blog through a summarising fetch tool. The regulatory claims in Sections 19 and 26 are grade B — and regulatory content decays fastest of anything here. §19.3 works a law that was passed, delayed, then repealed and replaced inside two years; the 2026 refresh is dated 2 October 2026 and the EU timetable has moved since it was first written.
    <div class="note">Every ledger row names its primary source, so re-verification is a lookup rather than a research project. <strong>Do it before client use.</strong> The worked examples — the £500m insurer, the £3bn life book, the $1bn health plan, the claims arithmetic — are illustrative constructions that teach arithmetic. Their inputs are chosen. They are not benchmarks and must not be quoted as market figures.</div>
  </div>
  <div class="grades">
    <div class="grade"><b>✓ Verified — repo</b><span>Proven against CI output in this repository. The strongest evidence here is not external.</span></div>
    <div class="grade"><b>B</b><span>Search-surfaced, corroborated across independent sources. The ceiling for anything outside the repo.</span></div>
    <div class="grade"><b>C</b><span>Single secondary source. Flagged, and not for client use.</span></div>
    <div class="grade d"><b>D</b><span>Argued positions and illustrative constructions, offered as such — often the most useful content in the section.</span></div>
  </div>
</div></section>
</main>

<footer><div class="wrap">
  <strong>The Insurance AI Product &amp; Strategy Learning Guide.</strong> {n_sections} sections · {words_long} words · {n_diag} diagrams · {n_instr} indexed instruments · {n_drills} defense drills · {n_checks} checkpoints · a source ledger in every section.
  The expansion layer of the master roadmap's register of ~400 topics across 19 domains, and the teaching counterpart to the 39-module reference library.
  <div class="note">Understand the economics → decide what should exist → build it with a boundary drawn through it → prove it → defend it → run it on Day 2. The full guide, section by section, lives alongside this page in <code>docs/insurance-ai-learning-guide/</code>. Nothing here is legal, regulatory or actuarial advice.</div>
</div></footer>
</div>
{embed_html}

<script>
// colour theme: system → light → dark, remembered where storage allows
(function(){{
  var b = document.getElementById("theme"), order = ["system", "light", "dark"], icon = {{system: "Auto", light: "Light", dark: "Dark"}};
  var t = "system"; try {{ t = localStorage.getItem("iag-theme") || "system"; }} catch (e) {{}}
  function apply(){{
    if (t === "system") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", t);
    b.textContent = icon[t]; b.setAttribute("aria-label", "Colour theme: " + t); b.title = "Theme: " + t + " (click to change)";
  }}
  b.addEventListener("click", function(){{
    t = order[(order.indexOf(t) + 1) % 3]; apply();
    try {{ localStorage.setItem("iag-theme", t); }} catch (e) {{}}
    document.dispatchEvent(new Event("themechange"));
  }});
  apply();
}})();
(function(){{
  var SECTIONS = {data};
  var KEY = "iaipsg.progress.v1";
  var GROUPS = [
    ["econ","Economics","t1"],["product","Product","t2"],["strategy","Strategy","t3"],
    ["tech","Technology","t4"],["trust","Trust & Risk","t5"],["change","Change & Craft","t6"],
    ["endtoend","End to End","amber"]
  ];
  var mem = {{}};
  var store = {{
    read: function(){{
      try {{ return JSON.parse(localStorage.getItem(KEY) || "{{}}"); }}
      catch (e) {{ return mem; }}
    }},
    write: function(v){{
      mem = v;
      try {{ localStorage.setItem(KEY, JSON.stringify(v)); }}
      catch (e) {{ /* private mode or sandboxed — memory only */ }}
    }}
  }};
  var state = store.read();
  var totalChecks = SECTIONS.reduce(function(a,s){{ return a + s.checks.length; }}, 0);

  function ticked(n){{ return (state[n] || []).length; }}
  function isOn(n,i){{ return (state[n] || []).indexOf(i) !== -1; }}

  function toggle(n,i,on){{
    var arr = state[n] ? state[n].slice() : [];
    var at = arr.indexOf(i);
    if (on && at === -1) arr.push(i);
    if (!on && at !== -1) arr.splice(at,1);
    if (arr.length) state[n] = arr; else delete state[n];
    store.write(state);
    render();
  }}

  var API = window.__guide = {{ hooks: [], sections: SECTIONS, ticked: ticked, isOn: isOn, toggle: toggle }};

  function render(){{
    Array.prototype.forEach.call(document.querySelectorAll('input[type=checkbox][data-s]'), function(cb){{
      cb.checked = isOn(cb.getAttribute("data-s"), parseInt(cb.getAttribute("data-i"), 10));
    }});
    var done = 0, secsStarted = 0;
    SECTIONS.forEach(function(s){{
      var t = ticked(s.n), pct = s.checks.length ? Math.round(t / s.checks.length * 100) : 0;
      done += t;
      if (t > 0) secsStarted++;
      var ring = document.querySelector('[data-ring="' + s.n + '"]');
      if (ring){{
        ring.firstChild.textContent = pct + "%";
        ring.className = "ring" + (pct === 100 ? " full" : (pct > 0 ? " on" : ""));
      }}
      var card = document.getElementById("s" + s.n);
      if (card) card.classList.toggle("done", pct === 100);
    }});
    var overall = totalChecks ? Math.round(done / totalChecks * 100) : 0;
    document.getElementById("navbar").style.width = overall + "%";
    document.getElementById("navpct").textContent = overall + "%";
    document.getElementById("bigpct").textContent = overall + "%";
    document.getElementById("bigcount").textContent = done + " of " + totalChecks;
    document.getElementById("bigsecs").textContent = secsStarted;

    GROUPS.forEach(function(g){{
      var mem2 = SECTIONS.filter(function(s){{ return s.group === g[0]; }});
      var tot = mem2.reduce(function(a,s){{ return a + s.checks.length; }}, 0);
      var got = mem2.reduce(function(a,s){{ return a + ticked(s.n); }}, 0);
      var pct = tot ? Math.round(got / tot * 100) : 0;
      var el = document.querySelector('[data-gbar="' + g[0] + '"]');
      if (el){{
        el.querySelector("i").style.width = pct + "%";
        el.querySelector(".c").textContent = got + " / " + tot + " checkpoints · " + mem2.length + " sections";
      }}
      var st = document.querySelector('[data-groupstat="' + g[0] + '"]');
      if (st) st.textContent = pct + "% complete";
    }});
    API.hooks.forEach(function(fn){{ fn(); }});
  }}
  API.render = render;

  // group bars
  var gb = document.getElementById("gbars");
  GROUPS.forEach(function(g){{
    var d = document.createElement("div");
    d.className = "gbar";
    d.setAttribute("data-gbar", g[0]);
    d.innerHTML = '<b>' + g[1] + '</b><div class="bar"><i style="background:var(--' + g[2] + ')"></i></div><div class="c"></div>';
    gb.appendChild(d);
  }});

  // checkboxes: one delegated listener, so the reader's checklists (added later) work too
  document.addEventListener("change", function(e){{
    var cb = e.target;
    if (cb && cb.matches && cb.matches('input[type=checkbox][data-s]'))
      toggle(cb.getAttribute("data-s"), parseInt(cb.getAttribute("data-i"), 10), cb.checked);
  }});

  // expand / collapse
  function setOpen(btn, open){{
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    document.getElementById(btn.getAttribute("aria-controls")).hidden = !open;
    btn.querySelector(".lbl").textContent = open ? "Hide contents" : "What's in it";
  }}
  Array.prototype.forEach.call(document.querySelectorAll("button.expand"), function(btn){{
    btn.addEventListener("click", function(){{
      setOpen(btn, btn.getAttribute("aria-expanded") !== "true");
    }});
  }});
  document.getElementById("expandAll").addEventListener("click", function(){{
    Array.prototype.forEach.call(document.querySelectorAll("button.expand"), function(b){{ setOpen(b, true); }});
  }});
  document.getElementById("collapseAll").addEventListener("click", function(){{
    Array.prototype.forEach.call(document.querySelectorAll("button.expand"), function(b){{ setOpen(b, false); }});
  }});
  document.getElementById("reset").addEventListener("click", function(){{
    if (!confirm("Clear every ticked checkpoint? This cannot be undone.")) return;
    state = {{}};
    store.write(state);
    render();
  }});

  // open the section a deep link points at
  if (location.hash && /^#s\d\d$/.test(location.hash)){{
    var target = document.querySelector(location.hash + " button.expand");
    if (target) setOpen(target, true);
  }}

  // filter + search
  var q = document.getElementById("q"), group = "all";
  function applyFilter(){{
    var term = q.value.trim().toLowerCase(), any = false;
    SECTIONS.forEach(function(s){{
      var card = document.getElementById("s" + s.n);
      if (!card) return;
      var inGroup = group === "all" || s.group === group;
      var hay = (s.n + " " + s.title + " " + s.blurb + " " + s.subs.join(" ") + " " + s.checks.join(" ")).toLowerCase();
      var hit = !term || hay.indexOf(term) !== -1;
      card.hidden = !(inGroup && hit);
      if (inGroup && hit) any = true;
    }});
    GROUPS.forEach(function(g){{
      var sec = document.getElementById(g[0]);
      if (!sec) return;
      sec.hidden = !SECTIONS.some(function(s){{
        var c = document.getElementById("s" + s.n);
        return s.group === g[0] && c && !c.hidden;
      }});
    }});
    document.getElementById("noresult").hidden = any;
  }}
  q.addEventListener("input", applyFilter);
  document.getElementById("clearq").addEventListener("click", function(){{
    q.value = ""; group = "all";
    Array.prototype.forEach.call(document.querySelectorAll(".chip"), function(c){{
      c.setAttribute("aria-pressed", c.getAttribute("data-g") === "all" ? "true" : "false");
    }});
    applyFilter();
  }});
  Array.prototype.forEach.call(document.querySelectorAll(".chip"), function(chip){{
    chip.addEventListener("click", function(){{
      group = chip.getAttribute("data-g");
      Array.prototype.forEach.call(document.querySelectorAll(".chip"), function(c){{
        c.setAttribute("aria-pressed", c === chip ? "true" : "false");
      }});
      applyFilter();
    }});
  }});

  render();
}})();
</script>
{embed_js}
"""

if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser(description="Build guide.html from the section markdown.")
    ap.add_argument("--link-base", help="absolute URL prefix for 'Read Section' links (publishing build)")
    ap.add_argument("--out", help="output path (default: guide.html next to this script)")
    ap.add_argument("--embed", action="store_true", help="render every section into the page (publishing build)")
    a = ap.parse_args()
    LINK_BASE, OUT_PATH, EMBED = a.link_base, a.out, a.embed
    build()

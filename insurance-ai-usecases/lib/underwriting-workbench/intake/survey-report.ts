// Risk survey / engineering inspection reports.
//
// This is the document the property appetite rules actually depend on.
// MC-1 through MC-10 ask about sprinklers, alarms, roof age, electrical age,
// defensible space, security, boiler inspection and business continuity; AD-2
// and AD-6 ask about unrepaired damage and unremediated violations. All of it
// lives in the surveyor's report, and until it is structured the only way to
// apply those rules is to hope a model reads the prose correctly.
//
// So the facts are read here, deterministically, and handed to the appetite
// agent as figures it is told not to re-derive. Every one carries the line it
// came from, because "the surveyor said the sprinklers are out of service" is a
// claim an underwriter will want to read in the surveyor's own words.
//
// Tri-state throughout. A report that does not mention sprinklers has not said
// there are none, and treating silence as absence would fire MC-1 on a risk
// nobody has asked about yet.

import {
  ParsedSurveyReport,
  RecommendationPriority,
  RecommendationStatus,
  SurveyProtection,
  SurveyRecommendation,
} from "@/lib/underwriting-workbench/intake/types";

/** Reads "Label: value" allowing several spellings of the label. */
function labelled(text: string, patterns: RegExp[]): { value: string; line: string } | null {
  for (const line of text.split(/\r?\n/)) {
    for (const p of patterns) {
      const m = line.match(p);
      if (m && m[1] && m[1].trim()) return { value: m[1].trim(), line: line.trim() };
    }
  }
  return null;
}

function label(...names: string[]): RegExp[] {
  return names.map((n) => new RegExp(`^\\s*${n}\\s*[:\\-]\\s*(.+)$`, "i"));
}

function parseDateLoose(raw: string): string | null {
  // "14 August 2026", "2026-08-14", "14/08/2026" all appear in real reports.
  const iso = raw.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;

  const dmy = raw.match(/\b(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})\b/);
  if (dmy) {
    const month = new Date(`${dmy[2]} 1, 2000`).getMonth();
    if (!Number.isNaN(month)) {
      return `${dmy[3]}-${String(month + 1).padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
    }
  }
  const slash = raw.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
  // Day-first: these reports are UK/EU-originated as often as not, and the
  // intake layer already defaults to day-first elsewhere.
  if (slash) return `${slash[3]}-${slash[2].padStart(2, "0")}-${slash[1].padStart(2, "0")}`;
  return null;
}

function monthsSince(iso: string): number | null {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return null;
  const ms = Date.now() - then;
  return Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24 * 30.44)));
}

/** Positive unless the line negates it — "no sprinklers", "sprinklers not present". */
function statedPresent(line: string, subject: RegExp): boolean | null {
  if (!subject.test(line)) return null;
  const negated =
    /\b(no|not|none|absent|without|lacking|missing|out of service|non[- ]?functional|inoperative|disabled)\b/i.test(
      line
    );
  return !negated;
}

function parseProtection(text: string): SurveyProtection {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out: SurveyProtection = {
    sprinklered: null,
    fireAlarm: null,
    centrallyMonitored: null,
    securitySystem: null,
    fireBrigadeResponseMinutes: null,
    hydrantCoverage: null,
    sourceLines: [],
  };

  const note = (line: string) => {
    if (!out.sourceLines.includes(line)) out.sourceLines.push(line);
  };

  for (const line of lines) {
    const sprinkler = statedPresent(line, /\bsprinkler/i);
    if (sprinkler !== null && out.sprinklered === null) {
      out.sprinklered = sprinkler;
      note(line);
    }

    const alarm = statedPresent(line, /\bfire alarm|smoke detect/i);
    if (alarm !== null && out.fireAlarm === null) {
      out.fireAlarm = alarm;
      note(line);
    }

    // "ARC monitored" is how a UK survey says this — an Alarm Receiving
    // Centre, the term on every NSI and SSAIB certificate. The US phrasing
    // ("central station") was the only one recognised, so a British survey
    // reported its alarms as not stated rather than as monitored.
    const monitored = statedPresent(line, /\b(central(ly)?[- ]?(station|monitor)|monitored centrally|remote monitor|arc[- ]?monitor|alarm receiving centre)/i);
    if (monitored !== null && out.centrallyMonitored === null) {
      out.centrallyMonitored = monitored;
      note(line);
    }

    const security = statedPresent(line, /\b(security system|intruder alarm|guard service|cctv)\b/i);
    if (security !== null && out.securitySystem === null) {
      out.securitySystem = security;
      note(line);
    }

    const hydrant = statedPresent(line, /\bhydrant/i);
    if (hydrant !== null && out.hydrantCoverage === null) {
      out.hydrantCoverage = hydrant;
      note(line);
    }

    // A UK survey says "Fire and Rescue Service attendance time"; a US one
    // says "fire brigade response". Both are the same number and the same
    // underwriting question.
    const response = line.match(/(?:brigade|fire (?:and rescue )?(?:service|rescue service)|frs|attendance|response)[^.\n]*?(\d{1,3})\s*(?:min|minutes)\b/i);
    if (response && out.fireBrigadeResponseMinutes === null) {
      out.fireBrigadeResponseMinutes = Number(response[1]);
      note(line);
    }
  }

  return out;
}

const STATUS_WORDS: { status: RecommendationStatus; pattern: RegExp }[] = [
  { status: "completed", pattern: /\b(completed|complete|closed|actioned|done|implemented|resolved)\b/i },
  { status: "in_progress", pattern: /\b(in progress|underway|ongoing|partially|scheduled|planned)\b/i },
  { status: "outstanding", pattern: /\b(outstanding|open|not (yet )?(actioned|completed|implemented)|overdue|pending)\b/i },
];

function parseRecommendations(text: string): SurveyRecommendation[] {
  const lines = text.split(/\r?\n/);
  const out: SurveyRecommendation[] = [];

  // Recommendations sit under a heading and are numbered or bulleted. A
  // continuation line ("Priority: High.") belongs to the item above it.
  let inSection = false;
  let openHeading = false;
  let current: SurveyRecommendation | null = null;

  const flush = () => {
    if (current) out.push(current);
    current = null;
  };

  for (const raw of lines) {
    const line = raw.trim();

    // "Open recommendations" and "Outstanding recommendations" head the same list.
    if (/^((open|outstanding)\s+)?(recommendations?|risk improvement|actions?)\b.*:?\s*$/i.test(line)) {
      flush();
      inSection = true;
      openHeading = /^(open|outstanding)\s/i.test(line);
      continue;
    }
    // A new top-level heading ends the section.
    if (inSection && /^[A-Z][A-Za-z ]{3,40}:\s*$/.test(line) && !/^priority/i.test(line)) {
      flush();
      inSection = false;
      continue;
    }
    if (!inSection || !line) continue;
    // A page marker from the PDF text layer ("-- 1 of 2 --") is not part of an item.
    if (/^--\s*\d+\s+of\s+\d+\s*--$/.test(line)) continue;

    // A horizontal rule ("---", "***") is not a bullet. Requiring whitespace
    // after the marker separates "- Replace the switchgear" from a rule line,
    // which otherwise reads as a recommendation and lands in the dossier as one.
    if (/^[-*_=]{3,}\s*$/.test(line) || /^[-*_=]{2,}[^\s]/.test(line)) {
      flush();
      continue;
    }
    const item = line.match(/^(?:(\d+)[.)]|[-*•])\s+(.+)$/);
    if (item) {
      flush();
      let body = item[2].trim();
      // A register line: "R-07-02 | High | Provide thermography evidence".
      // The reference and priority are the survey's own, so they are kept.
      const reg = body.match(/^([A-Z]{1,3}[-\w.]*\d)\s*\|\s*(high|medium|moderate|low)\s*\|\s*(.+)$/i);
      let status: RecommendationStatus = "unknown";
      if (reg) {
        // In a register line the words are the action, not its status:
        // "Provide completed thermography evidence" is an open item. Only an
        // explicit trailing marker ("— completed") or the heading decides.
        const marker = reg[3].match(/[—–-]\s*(completed|complete|closed|open|outstanding|in progress)\s*\.?$/i);
        if (marker) status = /^(completed|complete|closed)$/i.test(marker[1]) ? "completed" : /in progress/i.test(marker[1]) ? "in_progress" : "outstanding";
      } else {
        for (const s of STATUS_WORDS) {
          if (s.pattern.test(body)) {
            status = s.status;
            break;
          }
        }
      }
      if (reg) body = reg[3].trim();
      current = {
        ref: reg ? reg[1] : `R${String(out.length + 1).padStart(2, "0")}`,
        // Strip a leading status marker so the text reads as the action itself.
        text: body.replace(/^(outstanding|completed|complete|open|closed|in progress)\s*[-–—:]\s*/i, "").trim(),
        status,
        priority: reg ? ((reg[2].toLowerCase() === "moderate" ? "medium" : reg[2].toLowerCase()) as RecommendationPriority) : "unstated",
        raisedOn: null,
        sourceLine: line,
      };
      // Listed under "Open recommendations" with no status word: open is what the heading says.
      if (current.status === "unknown" && openHeading) current.status = "outstanding";
      continue;
    }

    if (current) {
      const priority = line.match(/priority\s*[:\-]?\s*(high|medium|moderate|low)/i);
      if (priority) {
        const p = priority[1].toLowerCase();
        current.priority = (p === "moderate" ? "medium" : p) as RecommendationPriority;
      }
      const raised = line.match(/(?:originally\s+)?raised\s*(?:on|in)?\s*[:\-]?\s*(.+?)\.?$/i);
      if (raised) current.raisedOn = parseDateLoose(raised[1]) ?? raised[1].trim();
      // Status can appear on the continuation line rather than the item line.
      if (current.status === "unknown") {
        for (const s of STATUS_WORDS) {
          if (s.pattern.test(line)) {
            current.status = s.status;
            break;
          }
        }
      }
      current.sourceLine = `${current.sourceLine} ${line}`.trim();
    }
  }
  flush();

  return out;
}

export function parseSurveyReport(rawText: string, fileName: string): ParsedSurveyReport {
  const warnings: string[] = [];
  // A header line often carries several labels: "Insured: X | Survey date: 17
  // Aug 2026 | Survey reference: RES-26-1847". Each label is read from its own
  // line; the recommendation register below still reads the original layout.
  const text = rawText.replace(/[ \t]+\|[ \t]+(?=[A-Z][A-Za-z ]{2,30}:)/g, "\n");

  const property = labelled(text, label("property", "site", "premises", "location"));
  const address = labelled(text, label("address", "situation"));
  const inspection = labelled(text, label("inspection date", "date of (?:inspection|survey)", "survey date", "visited"));
  const surveyor = labelled(text, label("surveyor", "inspected by", "engineer", "consultant"));
  const occupancy = labelled(text, label("occupancy", "trade", "use"));
  const construction = labelled(text, label("construction", "construction type"));
  const grade = labelled(text, label("overall(?: engineering)? risk grade", "risk grade", "overall grade", "grading"));

  const inspectionDate = inspection ? parseDateLoose(inspection.value) : null;
  if (inspection && !inspectionDate) {
    warnings.push(`Inspection date "${inspection.value}" could not be read as a date.`);
  }
  if (!inspection) warnings.push("No inspection date found — the report's currency cannot be assessed.");

  // "(LOC001)" beside the property name is the schedule reference, which is how
  // a survey gets tied to the location it actually covers.
  const refMatch = `${property?.value ?? ""} ${address?.value ?? ""}`.match(/\b(LOC\s?-?\d+|SITE\s?-?\d+)\b/i);

  const yearMatch = construction?.value.match(/\b(1[89]\d{2}|20\d{2})\b/);

  const recommendations = parseRecommendations(rawText);
  if (recommendations.length === 0) {
    warnings.push("No recommendations section could be read — outstanding actions cannot be assessed.");
  }

  return {
    fileName,
    propertyRef: refMatch ? refMatch[1].replace(/\s|-/g, "").toUpperCase() : null,
    propertyName: property?.value ?? null,
    address: address?.value ?? null,
    inspectionDate,
    ageMonths: inspectionDate ? monthsSince(inspectionDate) : null,
    surveyor: surveyor?.value ?? null,
    occupancy: occupancy?.value ?? null,
    construction: construction?.value ?? null,
    yearBuilt: yearMatch ? Number(yearMatch[1]) : null,
    protection: parseProtection(text),
    recommendations,
    overallGrade: grade?.value ?? null,
    warnings,
  };
}

/** Compact shape for the agents: the facts appetite rules actually test. */
export function surveyForAgents(reports: ParsedSurveyReport[]): Record<string, unknown> | null {
  if (reports.length === 0) return null;
  const outstanding = reports.flatMap((r) =>
    r.recommendations
      .filter((x) => x.status === "outstanding" || x.status === "in_progress")
      .map((x) => ({
        report: r.fileName,
        location: r.propertyRef ?? r.propertyName,
        action: x.text,
        status: x.status,
        priority: x.priority,
        raised_on: x.raisedOn,
      }))
  );

  return {
    reports_supplied: reports.length,
    locations_surveyed: reports.map((r) => r.propertyRef ?? r.propertyName).filter(Boolean),
    most_recent_inspection: reports
      .map((r) => r.inspectionDate)
      .filter((d): d is string => !!d)
      .sort()
      .reverse()[0] ?? null,
    oldest_report_age_months: Math.max(...reports.map((r) => r.ageMonths ?? 0)) || null,
    protection: reports.map((r) => ({
      location: r.propertyRef ?? r.propertyName,
      sprinklered: r.protection.sprinklered,
      fire_alarm: r.protection.fireAlarm,
      centrally_monitored: r.protection.centrallyMonitored,
      security_system: r.protection.securitySystem,
      brigade_response_minutes: r.protection.fireBrigadeResponseMinutes,
    })),
    outstanding_recommendations: outstanding,
    outstanding_count: outstanding.length,
    high_priority_outstanding: outstanding.filter((x) => x.priority === "high").length,
    overall_grades: reports.map((r) => r.overallGrade).filter(Boolean),
  };
}

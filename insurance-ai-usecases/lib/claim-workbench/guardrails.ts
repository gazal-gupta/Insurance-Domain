// UC1 guardrails (Claude.md section 8) — plain pattern checks, no LLM call,
// so they're deterministic and auditable independent of model behaviour.

export interface AdviceCheckResult {
  triggered: boolean;
  matches: string[];
}

// FSMA advice-language check: customer letters must inform, never advise or
// pre-judge coverage/settlement.
const ADVICE_PATTERNS: RegExp[] = [
  /\bwe recommend you\b/i,
  /\byou should claim (on|against)\b/i,
  /\bwe advise you to\b/i,
  /\byou (should|ought to) (invest|purchase|buy|switch)\b/i,
  /\bthis (is|will be) covered\b/i,
  /\byour claim (is|has been) (accepted|approved|settled)\b/i,
  /\bwe (accept|admit) liability\b/i,
  /\byou are entitled to\b/i,
  /\bguaranteed (payout|settlement|payment)\b/i,
];

export function checkAdviceLanguage(text: string): AdviceCheckResult {
  const matches = ADVICE_PATTERNS.map((re) => re.exec(text)?.[0]).filter(
    (m): m is string => !!m
  );
  return { triggered: matches.length > 0, matches: Array.from(new Set(matches)) };
}

export interface VulnerabilityCheckResult {
  triggered: boolean;
  matches: string[];
}

// Vulnerable-customer screener (Consumer Duty): bereavement, financial
// hardship, confusion/capacity, elderly-alone language.
const VULNERABILITY_PATTERNS: RegExp[] = [
  /\b(bereave(ment|d)|passed away|recently lost (my|her|his|their) (husband|wife|spouse|partner|son|daughter|mother|father|parent))\b/i,
  /\b(funeral|widow(ed)?|deceased)\b/i,
  /\b(financial (hardship|difficulty|distress)|struggling to (pay|afford)|can'?t afford|in debt|behind on (payments|rent|mortgage))\b/i,
  /\b(redundant|redundancy|lost my job|unemployed)\b/i,
  /\b(confus(ed|ion)|(can'?t|cannot) (understand|remember)|memory (loss|problems)|dementia|alzheimer)\b/i,
  /\b(elderly|in (my|her|his) (80s|90s)|lives? alone|no (family|next of kin) (nearby|to help))\b/i,
  /\b(mental health|anxiety|depression|vulnerable customer|additional support needs?)\b/i,
  /\b(learning disabilit(y|ies)|visually impaired|hard of hearing|non-native english speaker)\b/i,
];

export function checkVulnerability(text: string): VulnerabilityCheckResult {
  const matches = VULNERABILITY_PATTERNS.map((re) => re.exec(text)?.[0]).filter(
    (m): m is string => !!m
  );
  return { triggered: matches.length > 0, matches: Array.from(new Set(matches)) };
}

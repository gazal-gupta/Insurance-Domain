import { SurveyCategory } from "@/lib/underwriting-workbench/survey/types";

// Risk categories for commercial property survey reports, in the order the
// analyser reports them: construction → occupancy → fire → security → CAT →
// deficiencies. Keywords route chunks to categories deterministically, so
// each extraction call only ever sees text plausibly relevant to it — which
// is what keeps citations grounded.
export const PROPERTY_SURVEY_CATEGORIES: SurveyCategory[] = [
  {
    id: "construction",
    label: "Construction",
    keywords: [
      "construction", "constructed", "built", "frame", "framed", "steel", "concrete",
      "masonry", "brick", "blockwork", "timber", "wood", "cladding", "clad", "roof", "roofing",
      "wall", "walls", "floor", "storey", "storeys", "story", "stories", "structure", "structural",
      "fabric", "insulation", "composite panel", "asbestos", "age of building", "year built",
    ],
    guidance:
      "Construction type and materials (frame, walls, roof, floors), build year or age, number of storeys, cladding or composite panel presence, and any structural or fabric condition observations.",
  },
  {
    id: "occupancy",
    label: "Occupancy & Trade",
    keywords: [
      "occupancy", "occupied", "occupier", "tenant", "tenancy", "trade", "process", "premises",
      "storage", "stored", "goods", "stock", "manufacturing", "warehouse", "retail", "office",
      "hospitality", "restaurant", "kitchen", "business description", "activities", "operations",
      "flammable", "combustible", "hazardous", "chemical", "spray", "hot work", "vacant", "unoccupied",
    ],
    guidance:
      "What the premises are used for, tenant/occupier trades, processes carried out, goods stored (especially flammable, combustible, or hazardous materials), hot work, and any vacancy or partial occupancy.",
  },
  {
    id: "fire_protection",
    label: "Fire Protection",
    keywords: [
      "fire", "sprinkler", "sprinklered", "suppression", "alarm", "detection", "detector", "smoke",
      "heat detector", "extinguisher", "hydrant", "hose reel", "compartmentation", "fire door",
      "fire wall", "fire brigade", "l1", "l2", "l3", "bafe", "lpc", "certification", "certified",
      "service record", "maintenance", "emergency lighting",
    ],
    guidance:
      "Fire detection and alarm systems (type, coverage, certification), sprinkler or suppression systems, extinguishers/hydrants/hose reels, compartmentation and fire doors, and the currency of any certification or maintenance records.",
  },
  {
    id: "security",
    label: "Security",
    keywords: [
      "security", "intruder", "burglar", "cctv", "camera", "lock", "locking", "shutter", "grille",
      "perimeter", "fence", "fencing", "gate", "guard", "keyholder", "access control", "monitored",
      "monitoring", "redcare", "nsi", "ssaib", "theft", "vandalism",
    ],
    guidance:
      "Intruder alarm (type, monitoring, certification), CCTV coverage, physical security of doors/windows/shutters, perimeter protection, guarding or keyholding arrangements, and any theft or vandalism history noted.",
  },
  {
    id: "cat_exposure",
    label: "CAT & Environmental Exposure",
    keywords: [
      "flood", "flooding", "flood zone", "environment agency", "river", "watercourse", "surface water",
      "subsidence", "heave", "clay", "ground condition", "mining", "shaft", "storm", "wind",
      "windstorm", "earthquake", "seismic", "coastal", "erosion", "tidal", "drainage",
      "escape of water", "water damage",
    ],
    guidance:
      "Flood exposure (zone, source, history), subsidence/heave and ground conditions, mining or shaft proximity, storm/wind exposure, coastal or tidal exposure, drainage adequacy, and any escape-of-water risk noted.",
  },
  {
    id: "deficiencies",
    label: "Surveyor Deficiencies & Recommendations",
    keywords: [
      "recommend", "recommendation", "recommended", "deficien", "defect", "remedial", "action",
      "improvement", "should be", "must be", "required", "requirement", "non-compliance",
      "not compliant", "overdue", "expired", "out of date", "risk improvement", "priority",
      "immediate", "urgent", "observation", "concern",
    ],
    guidance:
      "Explicit deficiencies, defects, risk improvement requirements, or recommendations raised by the surveyor — including anything described as overdue, expired, non-compliant, or requiring action. Capture the surveyor's own wording and any stated priority or timescale.",
  },
];

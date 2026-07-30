// Local, fully deterministic fallback for the SnapQuote demo. No network call,
// no Math.random , same input always produces the same output. This is what
// renders if the Netlify Function fails, times out, or OPENAI_API_KEY isn't
// configured, so the demo never just breaks in front of a visitor.

import { PLANNING_DISCLAIMER, type Confidence, type SnapQuoteResult } from "./snapQuoteTypes";

interface CategoryProfile {
  projectType: string;
  keywords: string[];
  materials: string[];
  hoursPer100Sqft: [number, number];
  dollarsPerSqft: [number, number];
  flatHours: [number, number]; // used when no measurement is detected
  flatDollars: [number, number];
  scope: (scopeWords: ScopeWords) => string;
}

interface ScopeWords {
  repair: boolean;
  replace: boolean;
  install: boolean;
  build: boolean;
  isNew: boolean;
  small: boolean;
  large: boolean;
  urgent: boolean;
  leak: boolean;
  damage: boolean;
}

const CATEGORIES: CategoryProfile[] = [
  {
    projectType: "Deck / porch / patio",
    keywords: ["deck", "porch", "patio", "railing", "deck board", "decking"],
    materials: ["Decking boards or pavers", "Railing hardware", "Fasteners & brackets", "Sealant or stain"],
    hoursPer100Sqft: [14, 26],
    dollarsPerSqft: [16, 38],
    flatHours: [10, 22],
    flatDollars: [1800, 4200],
    scope: (s) =>
      s.replace || s.isNew || s.build
        ? "Build or replace deck/porch/patio structure, set posts or footings as needed, finish surface."
        : "Inspect structure, repair or replace damaged sections, secure railing, refinish surface.",
  },
  {
    projectType: "Roofing",
    keywords: ["roof", "shingle", "gutter", "flashing", "roofing"],
    materials: ["Shingles (matched)", "Underlayment", "Flashing", "Roofing nails & sealant"],
    hoursPer100Sqft: [10, 20],
    dollarsPerSqft: [22, 55],
    flatHours: [8, 28],
    flatDollars: [2200, 9000],
    scope: (s) =>
      s.leak || s.damage
        ? "Locate and seal leak source, replace damaged shingles/flashing, inspect surrounding area for hidden damage."
        : "Inspect roof surface, replace shingles/flashing as needed, reseal vulnerable seams.",
  },
  {
    projectType: "Painting (interior/exterior)",
    keywords: ["paint", "painting", "primer", "repaint"],
    materials: ["Primer", "Paint (2 coats)", "Tape & sheeting", "Brushes/rollers/sprayer supplies"],
    hoursPer100Sqft: [6, 12],
    dollarsPerSqft: [2.5, 6],
    flatHours: [6, 20],
    flatDollars: [900, 3800],
    scope: () => "Prep and mask surfaces, prime where needed, apply two finish coats.",
  },
  {
    projectType: "Plumbing",
    keywords: ["plumbing", "pipe", "faucet", "drain", "water heater", "toilet", "sink", "plumber"],
    materials: ["Fittings & supply lines", "Shutoff valves", "Sealant/solder as required", "Fixture (if replacing)"],
    hoursPer100Sqft: [0, 0],
    dollarsPerSqft: [0, 0],
    flatHours: [2, 10],
    flatDollars: [350, 2400],
    scope: (s) =>
      s.leak
        ? "Locate leak source, isolate and repair or replace affected line/fixture, pressure-test."
        : "Diagnose issue, replace or repair affected fixture/line, test for leaks.",
  },
  {
    projectType: "Electrical",
    keywords: ["electrical", "wiring", "outlet", "breaker", "panel", "light fixture", "electrician"],
    materials: ["Wiring & connectors", "Breaker or panel hardware (if needed)", "Fixture (if replacing)", "Code-required hardware"],
    hoursPer100Sqft: [0, 0],
    dollarsPerSqft: [0, 0],
    flatHours: [2, 12],
    flatDollars: [400, 3200],
    scope: () => "Diagnose circuit/fixture issue, repair or replace as needed, verify code compliance.",
  },
  {
    projectType: "Landscaping",
    keywords: ["landscap", "yard", "lawn", "garden", "irrigation", "sod", "mulch", "grading"],
    materials: ["Plants/sod/mulch as specified", "Soil amendment", "Edging or borders", "Irrigation parts (if applicable)"],
    hoursPer100Sqft: [4, 10],
    dollarsPerSqft: [3, 12],
    flatHours: [6, 20],
    flatDollars: [800, 5000],
    scope: () => "Prep grading and beds, install plantings/hardscape/irrigation as scoped, clean up site.",
  },
  {
    projectType: "Flooring",
    keywords: ["floor", "flooring", "hardwood", "laminate", "tile floor", "carpet", "subfloor"],
    materials: ["Flooring material", "Underlayment", "Transition strips", "Adhesive or fasteners"],
    hoursPer100Sqft: [10, 22],
    dollarsPerSqft: [4, 14],
    flatHours: [12, 36],
    flatDollars: [2400, 9800],
    scope: () => "Remove existing flooring if needed, prep subfloor, install new material with transitions.",
  },
  {
    projectType: "Drywall",
    keywords: ["drywall", "sheetrock", "wall patch", "ceiling patch", "spackle"],
    materials: ["Drywall sheets/patch panels", "Joint compound & tape", "Primer", "Fasteners"],
    hoursPer100Sqft: [5, 11],
    dollarsPerSqft: [2, 6],
    flatHours: [3, 14],
    flatDollars: [350, 2200],
    scope: (s) =>
      s.damage
        ? "Address underlying cause of damage if visible, patch/replace affected panels, finish to match surrounding texture."
        : "Patch or replace affected panels, tape and finish to match surrounding texture.",
  },
  {
    projectType: "Kitchen remodel",
    keywords: ["kitchen", "cabinet", "countertop", "backsplash"],
    materials: ["Cabinetry", "Countertop material", "Backsplash tile", "Plumbing fixtures"],
    hoursPer100Sqft: [0, 0],
    dollarsPerSqft: [0, 0],
    flatHours: [40, 120],
    flatDollars: [9000, 38000],
    scope: () => "Demo existing fixtures as needed, install cabinetry and countertops, finish plumbing/electrical tie-ins.",
  },
  {
    projectType: "Bathroom remodel",
    keywords: ["bathroom", "shower", "tile", "vanity", "tub"],
    materials: ["Tile & waterproofing membrane", "Vanity & fixtures", "Shower/tub unit", "Plumbing fittings"],
    hoursPer100Sqft: [0, 0],
    dollarsPerSqft: [0, 0],
    flatHours: [30, 90],
    flatDollars: [6500, 22000],
    scope: () => "Demo existing surfaces, address water damage if present, install fixtures, tile, and waterproofing.",
  },
  {
    projectType: "Fencing",
    keywords: ["fence", "gate", "fence post"],
    materials: ["Fence panels or pickets", "Posts", "Concrete footings", "Gate hardware"],
    hoursPer100Sqft: [0, 0],
    dollarsPerSqft: [0, 0],
    flatHours: [8, 18],
    flatDollars: [1500, 5200],
    scope: () => "Set posts on layout, hang panels or pickets, install gate hardware.",
  },
];

const GENERAL: CategoryProfile = {
  projectType: "General contracting / unspecified scope",
  keywords: [],
  materials: ["Materials scoped after site review", "Standard fasteners & finish supplies"],
  hoursPer100Sqft: [8, 16],
  dollarsPerSqft: [8, 20],
  flatHours: [8, 24],
  flatDollars: [1500, 6000],
  scope: () => "Scope assessed from the description provided. A site visit will sharpen materials, sequencing, and range.",
};

function detectCategory(text: string): CategoryProfile {
  let best = GENERAL;
  let bestHits = 0;
  for (const profile of CATEGORIES) {
    const hits = profile.keywords.filter((k) => text.includes(k)).length;
    if (hits > bestHits) {
      bestHits = hits;
      best = profile;
    }
  }
  return best;
}

function detectScopeWords(text: string): ScopeWords {
  return {
    repair: /\brepair(?:ing|ed)?\b/.test(text),
    replace: /\breplac(?:e|ing|ed)\b/.test(text),
    install: /\binstall(?:ing|ed)?\b/.test(text),
    build: /\bbuild(?:ing)?\b/.test(text),
    isNew: /\bnew\b/.test(text),
    small: /\bsmall\b/.test(text),
    large: /\blarge\b/.test(text),
    urgent: /\burgent(?:ly)?\b/.test(text),
    leak: /\bleak(?:s|ing|ed)?\b/.test(text),
    damage: /\bdamag(?:e|ed|ing)\b/.test(text),
  };
}

// Picks up patterns like "12x16", "12 x 16", "12'x16'" and returns square footage.
function detectSquareFootage(text: string): number | null {
  const match = text.match(/(\d{1,3})\s*['’]?\s*x\s*(\d{1,3})/i);
  if (!match) return null;
  const a = parseInt(match[1], 10);
  const b = parseInt(match[2], 10);
  if (!a || !b) return null;
  return a * b;
}

function pickRange(lo: number, hi: number, scale: number, rounding: number): [number, number] {
  const low = Math.round((lo * scale) / rounding) * rounding;
  const high = Math.round((hi * scale) / rounding) * rounding;
  return [Math.max(low, rounding), Math.max(high, low + rounding)];
}

function formatCurrency(value: number): string {
  return `$${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Deterministic size signal when no explicit measurement is found , based on
// description length, not randomness, so the same input always behaves the same.
function lengthSignal(text: string): number {
  const clamped = Math.min(Math.max(text.length, 20), 400);
  return 0.85 + ((clamped - 20) / (400 - 20)) * 0.5; // 0.85 .. 1.35
}

function computeConfidence(category: CategoryProfile, sqft: number | null, scopeWords: ScopeWords): Confidence {
  const hasClearScope = scopeWords.repair || scopeWords.replace || scopeWords.install || scopeWords.build || scopeWords.isNew;
  const knownCategory = category !== GENERAL;
  const hasSize = sqft !== null || scopeWords.small || scopeWords.large;

  if (!knownCategory && !hasSize && !hasClearScope) return "Low";
  if (knownCategory && hasSize && hasClearScope) return "Medium-High";
  if (knownCategory && (hasSize || hasClearScope)) return "Medium";
  return "Low";
}

export function generateFallbackEstimate(description: string): SnapQuoteResult {
  const text = description.toLowerCase().trim();
  const category = detectCategory(text);
  const scopeWords = detectScopeWords(text);
  const sqft = detectSquareFootage(text);
  const confidence = computeConfidence(category, sqft, scopeWords);

  let sizeScale = lengthSignal(text);
  if (scopeWords.small) sizeScale *= 0.75;
  if (scopeWords.large) sizeScale *= 1.4;

  const usesPerSqft = category.dollarsPerSqft[1] > 0 && sqft !== null;

  const [laborLow, laborHigh] = usesPerSqft
    ? pickRange(category.hoursPer100Sqft[0] * (sqft! / 100), category.hoursPer100Sqft[1] * (sqft! / 100), 1, 1)
    : pickRange(category.flatHours[0], category.flatHours[1], sizeScale, 1);

  const [priceLow, priceHigh] = usesPerSqft
    ? pickRange(category.dollarsPerSqft[0] * sqft!, category.dollarsPerSqft[1] * sqft!, 1, 50)
    : pickRange(category.flatDollars[0], category.flatDollars[1], sizeScale, 50);

  const assumptionsFound: string[] = [];
  if (sqft) assumptionsFound.push(`Detected approximate area of ${sqft} sq ft from the description.`);
  if (scopeWords.urgent || scopeWords.leak || scopeWords.damage) {
    assumptionsFound.push("Description suggests urgency (leak/damage/urgent) , treat as a priority site visit.");
  }
  if (assumptionsFound.length === 0) {
    assumptionsFound.push("No measurements or material preferences were stated , range assumes a typical residential scope.");
  }

  const whatWouldSharpenThis: string[] = [];
  if (!sqft) whatWouldSharpenThis.push("Exact measurements or dimensions of the work area");
  whatWouldSharpenThis.push("A few photos of current condition");
  whatWouldSharpenThis.push("Any specific material or brand preferences");

  return {
    projectType: category.projectType,
    scopeSummary: category.scope(scopeWords),
    assumptionsFound,
    likelyMaterials: category.materials,
    laborRange: `${laborLow}-${laborHigh} hours`,
    estimatedPlanningRange: `${formatCurrency(priceLow)} - ${formatCurrency(priceHigh)}`,
    confidence,
    whatWouldSharpenThis,
    suggestedNextStep:
      confidence === "Low"
        ? "Schedule a short site walkthrough to turn this into a real scope."
        : "Confirm measurements and material choices on site, then issue a firm quote.",
    disclaimer: PLANNING_DISCLAIMER,
  };
}

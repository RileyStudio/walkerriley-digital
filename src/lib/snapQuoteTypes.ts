// Shared shape returned by both the real AI path (netlify/functions/snapquote-demo.ts)
// and the local fallback engine (src/lib/snapQuoteFallback.ts). The frontend renders
// either one through the exact same result-panel code, so they have to agree on this
// exactly , if you change one, change both, plus the function's own JSON schema.

export type Confidence = "Low" | "Medium" | "Medium-High" | "High";

export interface SnapQuoteResult {
  projectType: string;
  scopeSummary: string;
  assumptionsFound: string[];
  likelyMaterials: string[];
  laborRange: string;
  estimatedPlanningRange: string;
  confidence: Confidence;
  whatWouldSharpenThis: string[];
  suggestedNextStep: string;
  disclaimer: string;
}

export const PLANNING_DISCLAIMER =
  "Planning range only. Site details, measurements, materials, and local conditions can change final pricing.";

// Defensive validation for whatever comes back over the wire , the OpenAI call uses
// response_format: json_object, but that only guarantees valid JSON, not that the
// model actually filled in every field correctly. If this fails, SnapQuoteDemo treats
// it the same as a network failure and falls back to the local engine.
export function isValidSnapQuoteResult(value: unknown): value is SnapQuoteResult {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.projectType === "string" &&
    v.projectType.length > 0 &&
    typeof v.scopeSummary === "string" &&
    v.scopeSummary.length > 0 &&
    Array.isArray(v.assumptionsFound) &&
    v.assumptionsFound.every((item) => typeof item === "string") &&
    Array.isArray(v.likelyMaterials) &&
    v.likelyMaterials.every((item) => typeof item === "string") &&
    typeof v.laborRange === "string" &&
    typeof v.estimatedPlanningRange === "string" &&
    typeof v.confidence === "string" &&
    ["Low", "Medium", "Medium-High", "High"].includes(v.confidence as string) &&
    Array.isArray(v.whatWouldSharpenThis) &&
    v.whatWouldSharpenThis.every((item) => typeof item === "string") &&
    typeof v.suggestedNextStep === "string" &&
    typeof v.disclaimer === "string"
  );
}

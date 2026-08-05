// Shared types for the page-level reveal cascade. ConsoleShell owns the
// actual sequencing; individual modules just read the Stage they've been
// handed and render accordingly , pending (nothing yet), typing (their
// gate line is being typed into the module bar), or ready (bar shows its
// real status, body is visually active).

export type Stage = "pending" | "typing" | "ready";

export type ModuleId = "demo" | "status" | "ledger" | "products" | "launch" | "direction" | "finalcta";

export interface ModuleState {
  stage: Stage;
  partial: string;
}

export interface SequenceStep {
  id: ModuleId;
  loadingLine: string;
  readyText: string;
  light: "ok" | "accent";
}

// One line per module gate. Kept short on purpose , these type at a fast,
// boot-log pace, not a reading pace. The order matches the page's own
// scroll order, so the cascade and the layout never disagree with each
// other about what's "next".
export const MODULE_SEQUENCE: SequenceStep[] = [
  { id: "demo", loadingLine: "loading SnapQuote AI...", readyText: "Operational", light: "ok" },
  { id: "status", loadingLine: "checking system status...", readyText: "Operational", light: "ok" },
  { id: "ledger", loadingLine: "checking trust layer...", readyText: "Recording", light: "ok" },
  { id: "products", loadingLine: "loading systems catalog...", readyText: "Available", light: "ok" },
  { id: "launch", loadingLine: "linking external systems...", readyText: "Live", light: "accent" },
  { id: "direction", loadingLine: "loading direction intake...", readyText: "Awaiting input", light: "ok" },
  { id: "finalcta", loadingLine: "compiling direction summary...", readyText: "Ready", light: "accent" },
];

export function buildPendingStates(): Record<ModuleId, ModuleState> {
  const states = {} as Record<ModuleId, ModuleState>;
  for (const step of MODULE_SEQUENCE) {
    states[step.id] = { stage: "pending", partial: "" };
  }
  return states;
}

export function buildReadyStates(): Record<ModuleId, ModuleState> {
  const states = {} as Record<ModuleId, ModuleState>;
  for (const step of MODULE_SEQUENCE) {
    states[step.id] = { stage: "ready", partial: step.readyText };
  }
  return states;
}

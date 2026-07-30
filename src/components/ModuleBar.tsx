import type { Stage } from "../lib/revealSequence";

interface ModuleBarProps {
  index: string;
  label: string;
  statusText: string;
  statusLight?: "ok" | "accent";
  // Omit both of these for a static bar (e.g. the hero, which never gates).
  // Pass them once a module is part of the page-level reveal cascade ,
  // "pending" shows a dim idle light, "typing" shows the gate line as
  // it's typed, "ready" shows statusText/statusLight as normal.
  stage?: Stage;
  loadingPartial?: string;
}

// Every section on the page renders one of these at its top edge.
// It's the thing that makes the page read as one operating panel
// instead of seven sections that happen to share a palette.
export default function ModuleBar({
  index,
  label,
  statusText,
  statusLight = "ok",
  stage,
  loadingPartial,
}: ModuleBarProps) {
  const lightVar = stage === "pending" ? "var(--ink-faint)" : statusLight === "accent" ? "var(--accent)" : "var(--ok)";

  const content =
    stage === undefined || stage === "ready" ? (
      statusText
    ) : stage === "typing" ? (
      <span className="cursor">{loadingPartial ?? ""}</span>
    ) : (
      ""
    );

  return (
    <div className="module-bar">
      <div className="module-bar__id mono">
        <span className="module-bar__index">{index}</span>
        <span className="module-bar__label">{label}</span>
      </div>
      <div className="module-bar__status mono">
        <span className="status-light" style={{ "--light-color": lightVar } as React.CSSProperties} />
        {content}
      </div>
    </div>
  );
}

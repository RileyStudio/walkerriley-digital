import ModuleBar from "./ModuleBar";
import type { Stage } from "../lib/revealSequence";

interface StatusItem {
  label: string;
  status: string;
  detail: string;
  light: "ok" | "accent";
}

const ITEMS: StatusItem[] = [
  {
    label: "SnapQuote AI",
    status: "Operational",
    detail: "Estimate engine available.",
    light: "ok",
  },
  {
    label: "IronBook",
    status: "Operational",
    detail: "Trust ledger framework active.",
    light: "ok",
  },
  {
    label: "Direction Intake",
    status: "Operational",
    detail: "Client-led pathing ready.",
    light: "ok",
  },
  {
    label: "Walker & Riley Console",
    status: "Live",
    detail: "This site is running as proof.",
    light: "accent",
  },
];

interface SystemStatusProps {
  stage: Stage;
  partial: string;
}

export default function SystemStatus({ stage, partial }: SystemStatusProps) {
  return (
    <section className="console-module" id="status">
      <ModuleBar index="03" label="System status" statusText="Operational" stage={stage} loadingPartial={partial} />
      <div className={`container module-body ${stage === "ready" ? "module-body--active" : "module-body--pending"}`}>
        <div className="status__grid">
          {ITEMS.map((item) => (
            <div className="status-card panel-texture" key={item.label}>
              <div className="status-card__top">
                <span
                  className="status-light"
                  style={
                    {
                      "--light-color": item.light === "ok" ? "var(--ok)" : "var(--accent)",
                    } as React.CSSProperties
                  }
                />
                <span className="status-card__status mono">{item.status}</span>
              </div>
              <h3 className="status-card__label">{item.label}</h3>
              <p className="status-card__detail">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

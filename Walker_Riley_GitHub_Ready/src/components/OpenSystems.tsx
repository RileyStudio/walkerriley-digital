import ModuleBar from "./ModuleBar";
import type { Stage } from "../lib/revealSequence";
import type { AddLedgerEvent } from "../lib/ledgerEvents";

interface SystemLaunch {
  name: string;
  description: string;
  buttonLabel: string;
  url: string;
  ledgerMessage: string;
}

const SYSTEMS: SystemLaunch[] = [
  {
    name: "SnapQuote AI",
    description:
      "Turn job notes into structured estimate drafts, planning ranges, and customer-ready quote flow.",
    buttonLabel: "Open SnapQuote AI",
    url: "https://snapquote-ai.com",
    ledgerMessage: "External system opened: SnapQuote AI",
  },
  {
    name: "IronBook",
    description: "A contractor/customer trust record for project history, proof, updates, and cleaner handoffs.",
    buttonLabel: "Open IronBook",
    url: "https://iron-book.com",
    ledgerMessage: "External system opened: IronBook",
  },
];

interface OpenSystemsProps {
  stage: Stage;
  partial: string;
  addLedgerEvent: AddLedgerEvent;
}

export default function OpenSystems({ stage, partial, addLedgerEvent }: OpenSystemsProps) {
  return (
    <section className="console-module" id="launch">
      <ModuleBar
        index="06"
        label="Open the full systems"
        statusText="Live"
        statusLight="accent"
        stage={stage}
        loadingPartial={partial}
      />
      <div className={`container module-body ${stage === "ready" ? "module-body--active" : "module-body--pending"}`}>
        <h2 className="launch__headline">Open the full systems.</h2>
        <p className="launch__sub">The console shows the signal. The full apps carry the work.</p>

        <div className="launch__grid">
          {SYSTEMS.map((system) => (
            <div className="launch-card panel-texture" key={system.name}>
              <div className="launch-card__top">
                <span className="status-light" style={{ "--light-color": "var(--accent)" } as React.CSSProperties} />
                <span className="launch-card__chip mono">{system.name}: live</span>
              </div>
              <h3 className="launch-card__name">{system.name}</h3>
              <p className="launch-card__desc">{system.description}</p>
              <a
                className="btn btn--primary btn--launch"
                href={system.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => addLedgerEvent(system.ledgerMessage, "info")}
              >
                {system.buttonLabel}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from "react";
import ModuleBar from "./ModuleBar";
import { prefersReducedMotion } from "../lib/typewriter";
import type { Stage } from "../lib/revealSequence";
import type { LedgerEvent } from "../lib/ledgerEvents";

interface LedgerFeedProps {
  stage: Stage;
  partial: string;
  events: LedgerEvent[];
}

const REVEAL_GAP_MS = 480;

export default function LedgerFeed({ stage, partial, events }: LedgerFeedProps) {
  // Which event ids have already been animated in. Rendering is driven off
  // this, not off `events` directly , that's what lets the very first batch
  // (the default boot entries) stagger in line by line while every event
  // that arrives later from a real SnapQuote run or Direction Intake
  // submission just appears the moment it lands, no replay, no refresh.
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const revealedSetRef = useRef<Set<string>>(new Set());
  const initialRevealStarted = useRef(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (stage !== "ready") return;

    const pending = events.filter((e) => !revealedSetRef.current.has(e.id));
    if (pending.length === 0) return;

    if (!initialRevealStarted.current) {
      initialRevealStarted.current = true;

      if (prefersReducedMotion()) {
        pending.forEach((e) => revealedSetRef.current.add(e.id));
        setRevealedIds((prev) => [...prev, ...pending.map((e) => e.id)]);
        return;
      }

      let i = 0;
      intervalRef.current = window.setInterval(() => {
        const event = pending[i];
        revealedSetRef.current.add(event.id);
        setRevealedIds((prev) => [...prev, event.id]);
        i += 1;
        if (i >= pending.length && intervalRef.current !== null) {
          window.clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }, REVEAL_GAP_MS);
    } else {
      // Already past the initial boot reveal , anything new (a real
      // SnapQuote run, a Direction Intake submission, a launch click)
      // reveals immediately, in order, as it arrives.
      pending.forEach((e) => revealedSetRef.current.add(e.id));
      setRevealedIds((prev) => [...prev, ...pending.map((e) => e.id)]);
    }
  }, [stage, events]);

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    };
  }, []);

  const revealedSet = new Set(revealedIds);
  const visibleEvents = events.filter((e) => revealedSet.has(e.id));

  return (
    <section className="console-module" id="ledger">
      <ModuleBar index="04" label="Trust ledger" statusText="Recording" stage={stage} loadingPartial={partial} />
      <div className={`container module-body ${stage === "ready" ? "module-body--active" : "module-body--pending"}`}>
        <div className="ledger-panel panel-texture mono">
          {visibleEvents.map((event) => (
            <p className="ledger-panel__line" key={event.id}>
              <span className={`ledger-panel__time ledger-panel__time--${event.type}`}>[{event.time}]</span>{" "}
              {event.message}
            </p>
          ))}
          <p className="ledger-panel__line ledger-panel__line--cursor cursor"> </p>
        </div>
      </div>
    </section>
  );
}

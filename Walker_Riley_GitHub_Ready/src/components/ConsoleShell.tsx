import { useEffect, useRef, useState } from "react";
import BootScreen from "./BootScreen";
import SystemBar from "./SystemBar";
import ConsoleHero from "./ConsoleHero";
import SnapQuoteDemo from "./SnapQuoteDemo";
import SystemStatus from "./SystemStatus";
import LedgerFeed from "./LedgerFeed";
import ProductGrid from "./ProductGrid";
import InnovationLab from "./InnovationLab";
import OpenSystems from "./OpenSystems";
import DirectionIntake from "./DirectionIntake";
import FinalCTA from "./FinalCTA";
import { prefersReducedMotion, sleep, typeText } from "../lib/typewriter";
import { MODULE_SEQUENCE, buildPendingStates, buildReadyStates, type ModuleId, type ModuleState } from "../lib/revealSequence";
import { buildDefaultLedgerEvents, createLedgerEvent, type LedgerEvent, type LedgerEventType } from "../lib/ledgerEvents";

const BOOT_SESSION_KEY = "wrConsoleBooted";
const REVEAL_DURATION_MS = 700;
const BOOT_CHAR_MS = 13;
const BOOT_SHORT_GAP_MS = 130;
const BOOT_LONG_GAP_MS = 280;
const BOOT_FINAL_HOLD_MS = 500;

// Cascade pacing for whatever the boot script didn't already cover
// (Systems We Build, Final CTA) , same mechanism as the boot lines,
// just running after the hero has had its own moment.
const CASCADE_CHAR_MS = 13;
const CASCADE_PRE_REVEAL_PAUSE_MS = 180;
const CASCADE_POST_REVEAL_PAUSE_MS = 280;

function hasBootedThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(BOOT_SESSION_KEY) === "true";
  } catch {
    return false;
  }
}

function markBooted(): void {
  try {
    window.sessionStorage.setItem(BOOT_SESSION_KEY, "true");
  } catch {
    // sessionStorage unavailable (private mode, etc) , degrade silently.
  }
}

function computeInitialSkip(): boolean {
  return prefersReducedMotion() || hasBootedThisSession();
}

type Phase = "intro" | "revealing" | "ready";

interface BootLine {
  text: string;
  longPause?: boolean;
  activates?: ModuleId;
}

// This is the whole point of this pass: these lines don't just play in
// an overlay and disappear. Specific ones reach through and activate the
// real module underneath, silently, while the overlay is still covering
// it , so when the overlay finally lifts, the page isn't starting from
// nothing. It's already partway alive, because the boot log built it.
const BOOT_SCRIPT: BootLine[] = [
  { text: "booting Walker & Riley Console..." },
  { text: "loading command center..." },
  { text: "loading direction-first framework..." },
  { text: "checking SnapQuote AI..." },
  { text: "SnapQuote AI: operational", longPause: true, activates: "demo" },
  { text: "checking IronBook trust layer..." },
  { text: "IronBook: operational", longPause: true, activates: "status" },
  { text: "loading trust ledger...", activates: "ledger" },
  { text: "loading direction intake...", activates: "direction" },
  { text: "command center ready", longPause: true },
];

export default function ConsoleShell() {
  const [phase, setPhase] = useState<Phase>(() => (computeInitialSkip() ? "ready" : "intro"));
  const [skip, setSkip] = useState<boolean>(computeInitialSkip);
  const [replayCount, setReplayCount] = useState(0);
  const [heroCanStart, setHeroCanStart] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const [moduleStates, setModuleStates] = useState<Record<ModuleId, ModuleState>>(() =>
    computeInitialSkip() ? buildReadyStates() : buildPendingStates(),
  );
  const [reducedMotion] = useState(prefersReducedMotion);

  const [bootStage, setBootStage] = useState<"prompt" | "log">("prompt");
  const [bootCompletedLines, setBootCompletedLines] = useState<string[]>([]);
  const [bootPartial, setBootPartial] = useState("");
  const [bootTyping, setBootTyping] = useState(false);

  // The shared ledger. This is the highest common ancestor of SnapQuoteDemo,
  // DirectionIntake, OpenSystems, and LedgerFeed , so this is where the
  // single source of truth lives. Nothing downstream keeps its own copy.
  const [ledgerEvents, setLedgerEvents] = useState<LedgerEvent[]>(buildDefaultLedgerEvents);

  function addLedgerEvent(message: string, type: LedgerEventType = "info") {
    const event = createLedgerEvent(message, type);
    // Temporary , confirms SnapQuote/Direction Intake/launch buttons are
    // actually reaching this function. Safe to remove once that's verified.
    console.log("[WR LEDGER EVENT]", event);
    setLedgerEvents((prev) => [event, ...prev].slice(0, 20));
  }

  const runToken = useRef(0);

  useEffect(() => {
    if (phase === "ready") markBooted();
  }, [phase]);

  function activateModule(id: ModuleId) {
    const step = MODULE_SEQUENCE.find((s) => s.id === id);
    if (!step) return;
    setModuleStates((prev) => ({ ...prev, [id]: { stage: "ready", partial: step.readyText } }));
  }

  function runBootScript(myToken: number) {
    const cancelled = () => runToken.current !== myToken;

    (async () => {
      setBootStage("log");
      setBootCompletedLines([]);

      for (const line of BOOT_SCRIPT) {
        if (cancelled()) return;

        setBootTyping(true);
        await typeText(line.text, BOOT_CHAR_MS, (partial) => {
          if (!cancelled()) setBootPartial(partial);
        }, cancelled);
        if (cancelled()) return;

        setBootTyping(false);
        setBootPartial("");
        setBootCompletedLines((prev) => [...prev, line.text]);
        if (line.activates) activateModule(line.activates);

        await sleep(line.longPause ? BOOT_LONG_GAP_MS : BOOT_SHORT_GAP_MS);
      }

      if (cancelled()) return;
      await sleep(BOOT_FINAL_HOLD_MS);
      if (cancelled()) return;

      setPhase("revealing");
      window.setTimeout(() => {
        if (cancelled()) return;
        setPhase("ready");
        setHeroCanStart(true);
      }, REVEAL_DURATION_MS);
    })();
  }

  // Whatever the boot script didn't already activate (Systems We Build,
  // Final CTA) finishes assembling right after the hero has had its
  // moment. Anything already ready from the boot phase is skipped ,
  // it doesn't get re-announced.
  useEffect(() => {
    if (skip || !heroReady) return;

    const myToken = ++runToken.current;
    const cancelled = () => runToken.current !== myToken;

    (async () => {
      for (const step of MODULE_SEQUENCE) {
        if (cancelled()) return;
        if (moduleStates[step.id].stage === "ready") continue;

        await typeText(
          step.loadingLine,
          CASCADE_CHAR_MS,
          (partial) => {
            if (!cancelled()) {
              setModuleStates((prev) => ({ ...prev, [step.id]: { stage: "typing", partial } }));
            }
          },
          cancelled,
        );
        if (cancelled()) return;

        await sleep(CASCADE_PRE_REVEAL_PAUSE_MS);
        if (cancelled()) return;

        setModuleStates((prev) => ({ ...prev, [step.id]: { stage: "ready", partial: step.readyText } }));
        await sleep(CASCADE_POST_REVEAL_PAUSE_MS);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroReady, skip]);

  function handleInitialize() {
    const myToken = ++runToken.current;
    runBootScript(myToken);
  }

  function handleReplay() {
    runToken.current += 1;
    setSkip(false);
    setHeroReady(false);
    setHeroCanStart(false);
    setModuleStates(buildPendingStates());
    setBootStage("prompt");
    setBootCompletedLines([]);
    setBootPartial("");
    setBootTyping(false);
    setLedgerEvents(buildDefaultLedgerEvents());
    setReplayCount((c) => c + 1);
    setPhase("intro");
  }

  function handleSkip() {
    runToken.current += 1;
    setSkip(true);
    setHeroReady(true);
    setHeroCanStart(true);
    setModuleStates(buildReadyStates());
    setPhase("ready");
  }

  const overlayVisible = phase === "intro" || phase === "revealing";
  const allModulesReady = MODULE_SEQUENCE.every((step) => moduleStates[step.id].stage === "ready");
  const cascadeInProgress = overlayVisible || !heroReady || !allModulesReady;

  return (
    <div className="app">
      <div className="console-frame-edge" aria-hidden={overlayVisible} inert={overlayVisible}>
        <SystemBar onReplayBoot={reducedMotion ? undefined : handleReplay} />

        <main className="console-frame">
          <ConsoleHero
            key={`hero-${replayCount}`}
            skip={skip}
            start={heroCanStart}
            onSequenceComplete={() => setHeroReady(true)}
          />
          <SnapQuoteDemo
            stage={moduleStates.demo.stage}
            partial={moduleStates.demo.partial}
            addLedgerEvent={addLedgerEvent}
          />
          <SystemStatus stage={moduleStates.status.stage} partial={moduleStates.status.partial} />
          <LedgerFeed
            stage={moduleStates.ledger.stage}
            partial={moduleStates.ledger.partial}
            events={ledgerEvents}
          />
          <ProductGrid stage={moduleStates.products.stage} partial={moduleStates.products.partial} />
          <InnovationLab stage={moduleStates.products.stage} partial={moduleStates.products.partial} />
          <OpenSystems
            stage={moduleStates.launch.stage}
            partial={moduleStates.launch.partial}
            addLedgerEvent={addLedgerEvent}
          />
          <DirectionIntake
            stage={moduleStates.direction.stage}
            partial={moduleStates.direction.partial}
            addLedgerEvent={addLedgerEvent}
          />
          <FinalCTA stage={moduleStates.finalcta.stage} partial={moduleStates.finalcta.partial} />
        </main>
      </div>

      {overlayVisible && (
        <BootScreen
          stage={bootStage}
          completedLines={bootCompletedLines}
          currentPartial={bootPartial}
          isTyping={bootTyping}
          leaving={phase === "revealing"}
          onInitialize={handleInitialize}
        />
      )}

      {!skip && cascadeInProgress && (
        <button type="button" className="reveal-skip mono" onClick={handleSkip}>
          Show full console
        </button>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import ModuleBar from "./ModuleBar";
import { generateFallbackEstimate } from "../lib/snapQuoteFallback";
import { isValidSnapQuoteResult, type SnapQuoteResult } from "../lib/snapQuoteTypes";
import { prefersReducedMotion, sleep, typeText } from "../lib/typewriter";
import type { Stage } from "../lib/revealSequence";
import type { AddLedgerEvent } from "../lib/ledgerEvents";

const PLACEHOLDER =
  "Example: Need a 12x16 deck repaired and stained. Boards are weathered, railing is loose, customer wants a rough range.";

// These type out immediately, in parallel with the real request , they're
// "what the system is doing", not literally gated on the network call.
// Only the very last line(s) wait on the actual response, below.
const PRE_LINES = [
  "receiving job description...",
  "sending scope to SnapQuote AI...",
  "analyzing trade category...",
  "estimating labor and material factors...",
  "generating planning range...",
];

const SUCCESS_FINAL_LINES = ["output ready"];
const FALLBACK_FINAL_LINES = ["AI channel unavailable", "running local SnapQuote fallback engine", "output ready"];

const CLIENT_FETCH_TIMEOUT_MS = 15000;

const BOOT_CHAR_MS = 11;
const BOOT_LINE_GAP_MS = 130;
const BOOT_TO_RESULT_PAUSE_MS = 260;
const RESULT_CHAR_MS = 18;
const LIST_CHAR_MS = 16;
const ROW_GAP_MS = 140;
const BLOCK_ROW_GAP_MS = 180;
const EMPHASIS_MS = 600;

type Phase = "idle" | "boot" | "result" | "done";

interface RowConfig {
  key: string;
  block: boolean;
  emphasize?: boolean;
  text?: string;
  items?: string[];
}

function buildRows(result: SnapQuoteResult): RowConfig[] {
  return [
    { key: "PROJECT TYPE", block: false, text: result.projectType },
    { key: "SCOPE SUMMARY", block: true, text: result.scopeSummary },
    { key: "ASSUMPTIONS FOUND", block: true, items: result.assumptionsFound },
    { key: "LIKELY MATERIALS", block: true, items: result.likelyMaterials },
    { key: "LABOR RANGE", block: false, text: result.laborRange },
    { key: "ESTIMATED PLANNING RANGE", block: false, text: result.estimatedPlanningRange, emphasize: true },
    { key: "CONFIDENCE", block: false, text: result.confidence, emphasize: true },
    { key: "WHAT WOULD SHARPEN THIS", block: true, items: result.whatWouldSharpenThis },
    { key: "SUGGESTED NEXT STEP", block: true, text: result.suggestedNextStep },
    { key: "DISCLAIMER", block: true, text: result.disclaimer },
  ];
}

interface ResolvedEstimate {
  data: SnapQuoteResult;
  usedFallback: boolean;
}

// The frontend never talks to OpenAI directly , it only ever calls this
// same-origin function path. Any failure (network, timeout, bad shape,
// missing API key server-side) falls back to the local deterministic
// engine rather than surfacing an error to the visitor.
async function resolveEstimate(description: string): Promise<ResolvedEstimate> {
  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), CLIENT_FETCH_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch("/.netlify/functions/snapquote-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
        signal: controller.signal,
      });
    } finally {
      window.clearTimeout(timeout);
    }

    if (!response.ok) throw new Error(`snapquote function responded ${response.status}`);

    const data = await response.json();
    if (!isValidSnapQuoteResult(data)) throw new Error("snapquote function returned an unexpected shape");

    return { data, usedFallback: false };
  } catch {
    return { data: generateFallbackEstimate(description), usedFallback: true };
  }
}

interface CurrentRowState {
  config: RowConfig;
  partialText?: string;
  partialItems?: string[];
}

interface SnapQuoteDemoProps {
  stage: Stage;
  partial: string;
  addLedgerEvent: AddLedgerEvent;
}

export default function SnapQuoteDemo({ stage, partial, addLedgerEvent }: SnapQuoteDemoProps) {
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [bootCompleted, setBootCompleted] = useState<string[]>([]);
  const [bootPartial, setBootPartial] = useState("");
  const [completedRows, setCompletedRows] = useState<RowConfig[]>([]);
  const [currentRow, setCurrentRow] = useState<CurrentRowState | null>(null);
  const [pulsingKey, setPulsingKey] = useState<string | null>(null);

  const runToken = useRef(0);

  useEffect(() => {
    return () => {
      // Invalidate any in-flight sequence on unmount.
      runToken.current += 1;
    };
  }, []);

  async function typeLines(lines: string[], cancelled: () => boolean) {
    for (const line of lines) {
      if (cancelled()) return;
      await typeText(line, BOOT_CHAR_MS, (p) => setBootPartial(p), cancelled);
      if (cancelled()) return;
      setBootCompleted((prev) => [...prev, line]);
      setBootPartial("");
      await sleep(BOOT_LINE_GAP_MS);
    }
  }

  async function handleGenerate() {
    const value = input.trim() || PLACEHOLDER;
    const myToken = ++runToken.current;
    const cancelled = () => runToken.current !== myToken;

    setBootCompleted([]);
    setBootPartial("");
    setCompletedRows([]);
    setCurrentRow(null);
    setPulsingKey(null);

    addLedgerEvent("SnapQuote request received", "info");

    try {
      if (prefersReducedMotion()) {
        setPhase("result");
        addLedgerEvent("Scope analysis started", "info");
        const resolved = await resolveEstimate(value);
        if (cancelled()) return;

        if (resolved.usedFallback) {
          addLedgerEvent("AI channel unavailable", "warning");
          addLedgerEvent("Fallback estimate engine completed", "success");
        } else {
          addLedgerEvent("AI estimate channel completed", "success");
        }

        const lines = [...PRE_LINES, ...(resolved.usedFallback ? FALLBACK_FINAL_LINES : SUCCESS_FINAL_LINES)];
        setBootCompleted(lines);
        setCompletedRows(buildRows(resolved.data));
        addLedgerEvent("Planning range generated", "success");
        setPhase("done");
        return;
      }

      setPhase("boot");

      // Real request starts now, concurrently with the cosmetic typing below ,
      // it does not wait for the typing to finish.
      addLedgerEvent("Scope analysis started", "info");
      const resultPromise = resolveEstimate(value);

      await typeLines(PRE_LINES, cancelled);
      if (cancelled()) return;

      const resolved = await resultPromise;
      if (cancelled()) return;

      if (resolved.usedFallback) {
        addLedgerEvent("AI channel unavailable", "warning");
        addLedgerEvent("Fallback estimate engine completed", "success");
      } else {
        addLedgerEvent("AI estimate channel completed", "success");
      }

      await typeLines(resolved.usedFallback ? FALLBACK_FINAL_LINES : SUCCESS_FINAL_LINES, cancelled);
      if (cancelled()) return;

      await sleep(BOOT_TO_RESULT_PAUSE_MS);
      if (cancelled()) return;

      const rows = buildRows(resolved.data);
      setPhase("result");
      addLedgerEvent("Planning range generated", "success");

      for (const row of rows) {
        if (cancelled()) return;

        if (row.items) {
          const typedItems: string[] = [];
          for (const item of row.items) {
            if (cancelled()) return;
            await typeText(
              item,
              LIST_CHAR_MS,
              (p) => setCurrentRow({ config: row, partialItems: [...typedItems, p] }),
              cancelled,
            );
            if (cancelled()) return;
            typedItems.push(item);
          }
          setCompletedRows((prev) => [...prev, { ...row, items: typedItems }]);
          setCurrentRow(null);
        } else if (row.text) {
          await typeText(
            row.text,
            RESULT_CHAR_MS,
            (p) => setCurrentRow({ config: row, partialText: p }),
            cancelled,
          );
          if (cancelled()) return;
          setCompletedRows((prev) => [...prev, row]);
          setCurrentRow(null);

          if (row.emphasize) {
            setPulsingKey(row.key);
            window.setTimeout(() => {
              if (!cancelled()) setPulsingKey(null);
            }, EMPHASIS_MS);
          }
        }

        await sleep(row.block ? BLOCK_ROW_GAP_MS : ROW_GAP_MS);
      }

      if (cancelled()) return;
      setPhase("done");
    } catch {
      // resolveEstimate already catches its own failures and falls back
      // locally, so reaching here means something unrelated broke. Log it
      // honestly rather than leaving the panel stuck mid-sequence.
      if (!cancelled()) {
        addLedgerEvent("Estimate transmission failed", "error");
        setPhase("idle");
      }
    }
  }

  const isRunning = phase === "boot" || (phase === "result" && currentRow !== null);

  function renderRow(row: RowConfig, opts: { partialText?: string; partialItems?: string[]; live: boolean }) {
    const valClass = [
      "demo-output__val",
      !row.block && row.key === "ESTIMATED PLANNING RANGE" ? "demo-output__val--accent" : "",
      row.block ? "demo-output__val--prose" : "",
      opts.live ? "cursor" : "",
      pulsingKey === row.key ? "demo-output__val--pulse" : "",
    ]
      .filter(Boolean)
      .join(" ");

    if (row.items) {
      const items = opts.partialItems ?? row.items ?? [];
      if (items.length === 0) return null;
      return (
        <div className="demo-output__row demo-output__row--block" key={row.key}>
          <span className="demo-output__key">{row.key}</span>
          <ul className="demo-output__list">
            {items.map((item, idx) => (
              <li key={idx} className={opts.live && idx === items.length - 1 ? "cursor" : ""}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      );
    }

    const text = opts.partialText ?? row.text ?? "";
    return (
      <div className={`demo-output__row ${row.block ? "demo-output__row--block" : ""}`} key={row.key}>
        <span className="demo-output__key">{row.key}</span>
        <span className={valClass}>{text}</span>
      </div>
    );
  }

  return (
    <section className="console-module" id="demo">
      <ModuleBar
        index="02"
        label="Live SnapQuote demo"
        statusText="Operational"
        stage={stage}
        loadingPartial={partial}
      />
      <div className={`container module-body ${stage === "ready" ? "module-body--active" : "module-body--pending"}`}>
        <div className="demo-grid">
          <div className="demo-panel demo-panel--input panel-texture">
            <span className="demo-panel__tag mono">Input terminal</span>

            <label className="demo-panel__label mono" htmlFor="job-input">
              Describe a job or idea.
            </label>
            <textarea
              id="job-input"
              className="demo-panel__textarea"
              placeholder={PLACEHOLDER}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={6}
            />

            <button className="btn btn--primary demo-panel__button" onClick={handleGenerate} disabled={isRunning}>
              {isRunning ? "Generating…" : "Generate Estimate"}
            </button>

            <p className="demo-panel__footnote">
              Real AI planning range when available, with an instant local fallback if it isn't. Try a different
              job , the output changes.
            </p>
          </div>

          <div className="demo-panel demo-panel--output panel-texture">
            <span className="demo-panel__tag mono">Result panel</span>

            {phase === "idle" && (
              <div className="demo-empty mono">
                <p className="cursor">{"> awaiting input"}</p>
                <p className="demo-empty__hint">
                  Describe a job on the left and generate an estimate to see a structured result here.
                </p>
              </div>
            )}

            {phase === "boot" && (
              <div className="demo-boot mono">
                {bootCompleted.map((line, idx) => (
                  <p className="demo-boot__line" key={idx}>
                    {`> ${line}`}
                  </p>
                ))}
                <p className="demo-boot__line cursor">{`> ${bootPartial}`}</p>
              </div>
            )}

            {(phase === "result" || phase === "done") && (
              <div className="demo-output mono">
                {completedRows.map((row) => renderRow(row, { live: false }))}
                {currentRow &&
                  renderRow(currentRow.config, {
                    partialText: currentRow.partialText,
                    partialItems: currentRow.partialItems,
                    live: true,
                  })}
                {phase === "done" && <p className="demo-output__end cursor"> </p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

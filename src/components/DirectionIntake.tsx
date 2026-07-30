import { useEffect, useState, type FormEvent } from "react";
import ModuleBar from "./ModuleBar";
import TypewriterLine from "./TypewriterLine";
import { prefersReducedMotion } from "../lib/typewriter";
import type { Stage } from "../lib/revealSequence";
import type { AddLedgerEvent } from "../lib/ledgerEvents";

type HelpType = "direction" | "pricing" | "both";
type Outcome = "idle" | "submitting" | "success" | "failure";

const HEADLINE = "Tell us what you're trying to build or fix.";
const SUCCESS_LINES = ["direction brief received", "notification queued", "Walker & Riley review pending"];
const FAILURE_LINES = ["transmission failed", "fallback contact available"];

const MAILTO_HREF =
  "mailto:hello@walkerriley.digital?subject=" +
  encodeURIComponent("Walker & Riley Direction Brief") +
  "&body=" +
  encodeURIComponent(
    "What I'm trying to build or fix:\nWhat I already have:\nWhat kind of help I want:\nMy timeline:\nMy contact info:\n",
  );

function encodeFormData(data: Record<string, string>): string {
  return new URLSearchParams(data).toString();
}

interface DirectionIntakeProps {
  stage: Stage;
  partial: string;
  addLedgerEvent: AddLedgerEvent;
}

export default function DirectionIntake({ stage, partial, addLedgerEvent }: DirectionIntakeProps) {
  const [build, setBuild] = useState("");
  const [have, setHave] = useState("");
  const [helpType, setHelpType] = useState<HelpType>("direction");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [timeline, setTimeline] = useState("");
  const [budgetComfort, setBudgetComfort] = useState("");
  const [notes, setNotes] = useState("");

  const [error, setError] = useState("");
  const [outcome, setOutcome] = useState<Outcome>("idle");
  const [lineIndex, setLineIndex] = useState(0);
  const [headlineTyped, setHeadlineTyped] = useState(false);

  const lines = outcome === "success" ? SUCCESS_LINES : outcome === "failure" ? FAILURE_LINES : [];

  useEffect(() => {
    if ((outcome === "success" || outcome === "failure") && prefersReducedMotion()) {
      setLineIndex(lines.length);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outcome]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (!build.trim() || !email.trim()) {
      setError("Add a few words on what you're building and an email so we can reply.");
      return;
    }

    setError("");
    setOutcome("submitting");
    setLineIndex(0);
    addLedgerEvent("Direction brief transmission started", "info");

    const payload = {
      "form-name": "direction-intake",
      name,
      email,
      phone,
      what_are_you_trying_to_build_or_fix: build,
      what_do_you_already_have: have,
      help_type: helpType,
      timeline,
      budget_comfort: budgetComfort,
      notes,
    };

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encodeFormData(payload),
      });
      if (!response.ok) throw new Error(`form submission responded ${response.status}`);
      setOutcome("success");
      addLedgerEvent("Direction brief received", "success");
      addLedgerEvent("Lead notification queued", "success");
      addLedgerEvent("Walker & Riley review pending", "info");
    } catch {
      setOutcome("failure");
      addLedgerEvent("Direction brief transmission failed", "error");
    }
  }

  if (outcome === "success" || outcome === "failure") {
    return (
      <section className="console-module" id="direction">
        <ModuleBar
          index="07"
          label="Direction intake"
          statusText={outcome === "success" ? "Brief received" : "Transmission failed"}
          statusLight="accent"
        />
        <div className="container module-body module-body--active">
          <div className="intake-confirm panel-texture mono">
            {lines.slice(0, lineIndex).map((line, idx) => (
              <p key={idx}>{`> ${line}`}</p>
            ))}
            {lineIndex < lines.length && (
              <TypewriterLine
                key={lineIndex}
                text={lines[lineIndex]}
                prefix="> "
                speed={16}
                onComplete={() => setLineIndex((i) => i + 1)}
              />
            )}

            {lineIndex >= lines.length && outcome === "success" && (
              <p className="intake-confirm__body">
                Direction brief received. We'll read it, reply, and suggest a sensible next step. No pressure, no
                funnel.
              </p>
            )}

            {lineIndex >= lines.length && outcome === "failure" && (
              <>
                <p className="intake-confirm__body">
                  Transmission failed. Please email{" "}
                  <a href="mailto:hello@walkerriley.digital">hello@walkerriley.digital</a>.
                </p>
                <a className="btn btn--primary intake-confirm__mailto" href={MAILTO_HREF}>
                  Email Walker &amp; Riley
                </a>
              </>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="console-module" id="direction">
      <ModuleBar
        index="07"
        label="Direction intake"
        statusText="Awaiting input"
        stage={stage}
        loadingPartial={partial}
      />
      <div className={`container module-body ${stage === "ready" ? "module-body--active" : "module-body--pending"}`}>
        <h2 className="intake__headline">
          {stage === "ready" ? (
            headlineTyped ? (
              HEADLINE
            ) : (
              <TypewriterLine as="span" text={HEADLINE} speed={20} onComplete={() => setHeadlineTyped(true)} />
            )
          ) : (
            "\u00A0"
          )}
        </h2>

        <form
          name="direction-intake"
          method="POST"
          data-netlify="true"
          className="intake-panel panel-texture"
          onSubmit={handleSubmit}
        >
          <input type="hidden" name="form-name" value="direction-intake" />

          <div className="intake-field">
            <label className="intake-field__label mono" htmlFor="intake-build">
              {"> What are you trying to build or fix?"}
            </label>
            <textarea
              id="intake-build"
              name="what_are_you_trying_to_build_or_fix"
              className="intake-field__textarea"
              rows={3}
              value={build}
              onChange={(e) => setBuild(e.target.value)}
              placeholder="A new site, an internal tool, a system to replace a manual process…"
            />
          </div>

          <div className="intake-field">
            <label className="intake-field__label mono" htmlFor="intake-have">
              {"> What do you already have?"}
            </label>
            <textarea
              id="intake-have"
              name="what_do_you_already_have"
              className="intake-field__textarea"
              rows={2}
              value={have}
              onChange={(e) => setHave(e.target.value)}
              placeholder="An old site, a spreadsheet, nothing yet…"
            />
          </div>

          <div className="intake-field">
            <span className="intake-field__label mono">{"> Honest direction, pricing, or both?"}</span>
            <div className="intake-toggle">
              <button
                type="button"
                className={`intake-toggle__option mono ${helpType === "direction" ? "is-active" : ""}`}
                onClick={() => setHelpType("direction")}
              >
                Honest direction
              </button>
              <button
                type="button"
                className={`intake-toggle__option mono ${helpType === "pricing" ? "is-active" : ""}`}
                onClick={() => setHelpType("pricing")}
              >
                Pricing
              </button>
              <button
                type="button"
                className={`intake-toggle__option mono ${helpType === "both" ? "is-active" : ""}`}
                onClick={() => setHelpType("both")}
              >
                Both
              </button>
            </div>
          </div>

          <div className="intake-field intake-field--contact">
            <label className="intake-field__label mono" htmlFor="intake-name">
              {"> Contact info"}
            </label>
            <div className="intake-contact-row">
              <input
                id="intake-name"
                name="name"
                className="intake-field__input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
              />
              <input
                id="intake-email"
                name="email"
                className="intake-field__input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
              />
              <input
                id="intake-phone"
                name="phone"
                className="intake-field__input"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone (optional)"
              />
            </div>
          </div>

          <div className="intake-field">
            <label className="intake-field__label mono" htmlFor="intake-timeline">
              {"> Timeline"}
            </label>
            <input
              id="intake-timeline"
              name="timeline"
              className="intake-field__input"
              type="text"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              placeholder="ASAP, next month, just exploring…"
            />
          </div>

          <div className="intake-field">
            <label className="intake-field__label mono" htmlFor="intake-budget">
              {"> Budget comfort (optional)"}
            </label>
            <input
              id="intake-budget"
              name="budget_comfort"
              className="intake-field__input"
              type="text"
              value={budgetComfort}
              onChange={(e) => setBudgetComfort(e.target.value)}
              placeholder="A range is fine , or leave blank"
            />
          </div>

          <div className="intake-field">
            <label className="intake-field__label mono" htmlFor="intake-notes">
              {"> Extra notes"}
            </label>
            <textarea
              id="intake-notes"
              name="notes"
              className="intake-field__textarea"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anything else worth knowing up front…"
            />
          </div>

          {error && <p className="intake-error mono">{`> ${error}`}</p>}

          <button className="btn btn--primary intake__submit" type="submit" disabled={outcome === "submitting"}>
            {outcome === "submitting" ? "Sending…" : "Submit Direction Brief"}
          </button>
        </form>
      </div>
    </section>
  );
}

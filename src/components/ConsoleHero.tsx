import { useEffect, useRef, useState } from "react";
import ModuleBar from "./ModuleBar";
import TypewriterLine from "./TypewriterLine";

const CHIPS = ["Direction-first", "Growth-first", "Client-led", "Systems online"];
const HEADLINE = "The front door is not a pitch. It is proof.";
const SUPPORTING = "Tell us what you're trying to build or fix. We'll show you what direction looks like.";

type Step = "idle" | "headline" | "supporting" | "done";

function focusDemo() {
  window.setTimeout(() => {
    document.getElementById("job-input")?.focus();
  }, 450);
}

interface ConsoleHeroProps {
  skip: boolean;
  start: boolean;
  onSequenceComplete: () => void;
}

export default function ConsoleHero({ skip, start, onSequenceComplete }: ConsoleHeroProps) {
  const [step, setStep] = useState<Step>(skip ? "done" : "idle");
  const calledRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (skip) {
      setStep("done");
      if (!calledRef.current) {
        calledRef.current = true;
        onSequenceComplete();
      }
      return;
    }
    if (start) {
      setStep((current) => (current === "idle" ? "headline" : current));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skip, start]);

  function handleHeadlineDone() {
    window.setTimeout(() => {
      if (mountedRef.current) setStep("supporting");
    }, 180);
  }

  function handleSupportingDone() {
    window.setTimeout(() => {
      if (!mountedRef.current) return;
      setStep("done");
      if (!calledRef.current) {
        calledRef.current = true;
        onSequenceComplete();
      }
    }, 220);
  }

  return (
    <section className="console-module hero" id="overview">
      <ModuleBar index="01" label="Command center" statusText="Online" />
      <div className="container module-body hero__body">
        <h1 className="hero__headline">
          {step === "headline" ? (
            <TypewriterLine as="span" text={HEADLINE} speed={20} onComplete={handleHeadlineDone} />
          ) : step === "supporting" || step === "done" ? (
            HEADLINE
          ) : (
            "\u00A0"
          )}
        </h1>

        <p className="hero__supporting">
          {step === "supporting" ? (
            <TypewriterLine as="span" text={SUPPORTING} speed={20} onComplete={handleSupportingDone} />
          ) : step === "done" ? (
            SUPPORTING
          ) : (
            "\u00A0"
          )}
        </p>

        <div className={`hero__reveal ${step === "done" ? "hero__reveal--visible" : ""}`}>
          <p className="hero__sub">
            Walker &amp; Riley builds working systems for growth, trust, and direction. This page does not just
            describe that. It runs them.
          </p>

          <div className="hero__ctas">
            <a className="btn btn--primary" href="#demo" onClick={focusDemo}>
              Run a test quote
            </a>
            <a className="btn btn--ghost" href="#direction">
              Start a direction session
            </a>
          </div>

          <ul className="hero__chips">
            {CHIPS.map((chip) => (
              <li key={chip} className="hero__chip mono">
                {chip}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

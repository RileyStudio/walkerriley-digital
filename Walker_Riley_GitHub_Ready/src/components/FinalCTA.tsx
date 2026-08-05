import { useEffect, useState } from "react";
import ModuleBar from "./ModuleBar";
import TypewriterLine from "./TypewriterLine";
import type { Stage } from "../lib/revealSequence";

const HEADLINE = "Your goal does not become our sales target. It becomes our direction.";
const SUB = "We are not a sales department. We are a growth area.";

type Step = "idle" | "headline" | "sub" | "done";

interface FinalCTAProps {
  stage: Stage;
  partial: string;
}

export default function FinalCTA({ stage, partial }: FinalCTAProps) {
  const [step, setStep] = useState<Step>("idle");

  useEffect(() => {
    if (stage === "ready" && step === "idle") {
      setStep("headline");
    }
  }, [stage, step]);

  return (
    <section className="console-module final-cta" id="contact">
      <ModuleBar
        index="08"
        label="Final console CTA"
        statusText="Ready"
        statusLight="accent"
        stage={stage}
        loadingPartial={partial}
      />
      <div className={`container module-body final-cta__inner ${stage === "ready" ? "module-body--active" : "module-body--pending"}`}>
        <h2 className="final-cta__headline">
          {step === "headline" ? (
            <TypewriterLine as="span" text={HEADLINE} speed={20} onComplete={() => setStep("sub")} />
          ) : step === "sub" || step === "done" ? (
            HEADLINE
          ) : (
            "\u00A0"
          )}
        </h2>

        <p className="final-cta__sub">
          {step === "sub" ? (
            <TypewriterLine as="span" text={SUB} speed={20} onComplete={() => setStep("done")} />
          ) : step === "done" ? (
            SUB
          ) : (
            "\u00A0"
          )}
        </p>

        <div className={`final-cta__reveal ${step === "done" ? "final-cta__reveal--visible" : ""}`}>
          <img src="/logo-full.png" alt="Walker & Riley Digital Solutions" className="final-cta__logo" />

          <div className="final-cta__ctas">
            <a className="btn btn--primary" href="#direction">
              Start With Direction
            </a>
            <a className="btn btn--ghost" href="mailto:hello@walkerriley.digital">
              Email Walker &amp; Riley
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

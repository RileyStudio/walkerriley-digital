// Purely presentational now , ConsoleShell owns the actual typing
// sequence (and, critically, the side effects each line triggers in the
// page underneath). This component just renders whatever state it's
// handed: the initial prompt, or the running log.

interface BootScreenProps {
  stage: "prompt" | "log";
  completedLines: string[];
  currentPartial: string;
  isTyping: boolean;
  leaving: boolean;
  onInitialize: () => void;
}

export default function BootScreen({
  stage,
  completedLines,
  currentPartial,
  isTyping,
  leaving,
  onInitialize,
}: BootScreenProps) {
  return (
    <div className={`boot-screen ${leaving ? "boot-screen--leaving" : ""}`}>
      <div className="boot-screen__inner">
        <div className="boot-screen__brand mono">
          <img src="/logo-mark.png" alt="" className="boot-screen__logo" />
          W&amp;R CONSOLE
        </div>

        {stage === "prompt" && (
          <div className="boot-screen__prompt">
            <p className="boot-screen__prompt-text mono">Press start to boot direction system.</p>
            <button className="btn btn--primary" onClick={onInitialize}>
              Initialize Console
            </button>
          </div>
        )}

        {stage === "log" && (
          <div className="boot-screen__log mono">
            {completedLines.map((line, idx) => {
              const isLast = idx === completedLines.length - 1 && !isTyping;
              return (
                <p className={`boot-screen__line ${isLast ? "boot-screen__line--final" : ""}`} key={idx}>
                  {`> ${line}`}
                </p>
              );
            })}
            {isTyping && <p className="boot-screen__line cursor">{`> ${currentPartial}`}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

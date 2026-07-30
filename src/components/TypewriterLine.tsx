import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion, typeText } from "../lib/typewriter";

interface TypewriterLineProps {
  text: string;
  speed?: number;
  prefix?: string;
  className?: string;
  onComplete?: () => void;
  as?: "p" | "span" | "div";
}

// Types `text` out on mount, calls onComplete exactly once when done.
// Re-mount with a fresh `key` from the parent to run it again , that's
// the whole contract, which is what lets BootScreen sequence a list of
// these without any shared animation state between them.
export default function TypewriterLine({
  text,
  speed = 14,
  prefix = "",
  className,
  onComplete,
  as = "p",
}: TypewriterLineProps) {
  const [partial, setPartial] = useState("");
  const [done, setDone] = useState(false);
  const tokenRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const myToken = ++tokenRef.current;
    const cancelled = () => tokenRef.current !== myToken || !mountedRef.current;

    if (prefersReducedMotion()) {
      setPartial(text);
      setDone(true);
      onComplete?.();
      return;
    }

    setPartial("");
    setDone(false);

    typeText(text, speed, (next) => {
      if (!cancelled()) setPartial(next);
    }, cancelled).then((finished) => {
      if (finished && !cancelled()) {
        setDone(true);
        onComplete?.();
      }
    });

    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const Tag = as;

  return (
    <Tag className={`${className ?? ""} ${done ? "" : "cursor"}`.trim()}>
      {prefix}
      {partial}
    </Tag>
  );
}

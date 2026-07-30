// A tiny sequencing engine for "type this out, then that, then that"
// console behavior. Deliberately not a generic animation library ,
// just enough to drive a boot log followed by a line-by-line result
// reveal, with clean cancellation when a new run starts mid-sequence.

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Types `text` character by character, calling onUpdate with the
// growing substring. Bails out early (without finishing) if
// `isCancelled` flips true mid-flight, so a new run can interrupt
// an old one cleanly.
export async function typeText(
  text: string,
  msPerChar: number,
  onUpdate: (partial: string) => void,
  isCancelled: () => boolean,
): Promise<boolean> {
  for (let i = 1; i <= text.length; i++) {
    if (isCancelled()) return false;
    onUpdate(text.slice(0, i));
    await sleep(msPerChar);
  }
  return true;
}

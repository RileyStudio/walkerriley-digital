// Single source of truth for ledger events. ConsoleShell owns the actual
// state (it's the lowest common ancestor of SnapQuoteDemo, DirectionIntake,
// and LedgerFeed) , this file just holds the shared shape and a couple of
// pure helpers so that file doesn't have to redefine them.

export type LedgerEventType = "info" | "success" | "warning" | "error";

export interface LedgerEvent {
  id: string;
  time: string;
  message: string;
  type: LedgerEventType;
}

// What SnapQuoteDemo, DirectionIntake, and the new launch buttons actually
// receive as a prop , they call this, they don't touch ledger state directly.
export type AddLedgerEvent = (message: string, type?: LedgerEventType) => void;

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function buildDefaultLedgerEvents(): LedgerEvent[] {
  const time = formatTimeNow();
  return [
    { id: "boot-1", time, message: "SnapQuote engine checked", type: "info" },
    { id: "boot-2", time, message: "Direction intake online", type: "success" },
    { id: "boot-3", time, message: "IronBook trust layer active", type: "success" },
    { id: "boot-4", time, message: "Walker & Riley Console deployed", type: "info" },
  ];
}

export function createLedgerEvent(message: string, type: LedgerEventType = "info"): LedgerEvent {
  return {
    id:
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`,
    time: formatTimeNow(),
    message,
    type,
  };
}

export const PHASES = [
  "Assess",
  "Insights",
  "Hypotheses",
  "Testing",
  "Refined",
  "MetaReflect",
] as const;

export type Phase = (typeof PHASES)[number];

export type ActionType =
  | "chat/turnStarted"
  | "chat/delta"
  | "chat/toolCallFailed"
  | "chat/toolCallConfirmed"
  | "phase/result";

export type GateName = "consent" | "KickGuard" | "none";

export type Section = {
  id: string;
  sigil: string;
  body: string;
};

export type Trace = {
  id: string;
  at: string;
  actionType: ActionType | string;
  gateApplied: GateName;
  gateResult: "pass" | "halt" | "denied";
  outcome: string;
  serverSeq: number;
};

export type KnowledgeUnit = {
  id: string;
  phase: Phase;
  title: string;
  body: string;
  residual: string;
  confidence: "high" | "medium" | "low";
  at: string;
  archived?: boolean;
};

export type PendingGate = {
  action: ActionType;
  gate: "consent" | "KickGuard";
  note: string;
};

export function isClientDispatchable(type: ActionType): boolean {
  return type === "chat/turnStarted" || type === "chat/toolCallConfirmed";
}

export function gateFor(type: ActionType): PendingGate["gate"] | null {
  if (type === "chat/toolCallConfirmed") return "KickGuard";
  if (type === "chat/turnStarted") return "consent";
  return null;
}

let seq = 0;
export function nid(prefix: string): string {
  seq += 1;
  return `${prefix}-${Date.now().toString(36)}-${seq}`;
}

export function sectionFor(
  type: ActionType,
  note: string,
  decision?: "confirmed" | "denied",
): Section {
  if (type === "chat/turnStarted") {
    return { id: nid("sec"), sigil: "⫻data/signal", body: note || "Neues Forschungssignal." };
  }
  if (type === "chat/delta") {
    return { id: nid("sec"), sigil: "⫻data/note", body: note || "Anmerkung am Transcript." };
  }
  if (type === "chat/toolCallFailed") {
    return {
      id: nid("sec"),
      sigil: "⫻data/tool",
      body: note || "Tool-Aufruf fehlgeschlagen. Muster für Assess.",
    };
  }
  if (type === "chat/toolCallConfirmed") {
    return {
      id: nid("sec"),
      sigil: "⫻data/tool",
      body:
        decision === "denied"
          ? "KickGuard: Tool abgelehnt."
          : note || "KickGuard: Tool bestätigt.",
    };
  }
  return { id: nid("sec"), sigil: "⫻data/insight", body: note };
}

export function outcomeFor(type: ActionType, decision?: "confirmed" | "denied"): string {
  if (type === "chat/toolCallFailed") return "failed";
  if (type === "chat/toolCallConfirmed") return decision === "denied" ? "denied" : "confirmed";
  if (type === "phase/result") return "insight";
  if (type === "chat/turnStarted") return "started";
  return "noted";
}

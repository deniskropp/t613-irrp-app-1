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
  | "phase/result"
  | "meta/reflect";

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
  return type === "chat/turnStarted" || type === "chat/toolCallConfirmed" || type === "meta/reflect";
}

export function gateFor(type: ActionType): PendingGate["gate"] | null {
  if (type === "chat/toolCallConfirmed") return "KickGuard";
  if (type === "chat/turnStarted" || type === "meta/reflect") return "consent";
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
  if (type === "meta/reflect") {
    return { id: nid("sec"), sigil: "⫻meta/reflect", body: note || "MeTA-Reflexion zum Zyklus." };
  }
  return { id: nid("sec"), sigil: "⫻data/insight", body: note };
}

export function outcomeFor(type: ActionType, decision?: "confirmed" | "denied"): string {
  if (type === "chat/toolCallFailed") return "failed";
  if (type === "chat/toolCallConfirmed") return decision === "denied" ? "denied" : "confirmed";
  if (type === "phase/result") return "insight";
  if (type === "chat/turnStarted") return "started";
  if (type === "meta/reflect") return "meta";
  return "noted";
}

export function generateAuditMarkdown(input: {
  objective: string;
  phase: Phase;
  coherence: string;
  residual: string;
  transcript: Section[];
  units: KnowledgeUnit[];
  traces: Trace[];
}): string {
  const { objective, phase, coherence, residual, transcript, units, traces } = input;
  const date = new Date().toISOString().slice(0, 10);
  return `# IRRP Audit Package — ${date}

**Living Objective**: ${objective}

**Phase**: ${phase}  
**Coherence**: ${coherence}  
**Residual Uncertainty**: ${residual}

## Transcript (SoT)

${transcript.map((s) => `### ${s.sigil}\n${s.body}`).join("\n\n")}

## Knowledge Units

${units
  .map(
    (u) =>
      `- **${u.title}** (${u.phase}, ${u.confidence}${u.archived ? ", archived" : ""})\n  ${u.body}\n  Residual: ${u.residual}`,
  )
  .join("\n\n")}

## Audit Traces

${traces
  .slice(0, 30)
  .map(
    (t) =>
      `- #${t.serverSeq} \`${t.actionType}\` | gate:${t.gateApplied}/${t.gateResult} | ${t.outcome} | ${t.at}`,
  )
  .join("\n")}

---
Generated from ⫻component:TranscriptProjector surface. Transcript remains Source of Truth.
`;
}

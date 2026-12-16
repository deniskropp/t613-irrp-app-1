import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  nid,
  outcomeFor,
  sectionFor,
  type ActionType,
  type KnowledgeUnit,
  type Phase,
  type Section,
  type Trace,
} from "./projector";

export type RuntimeDraft = {
  insight: string;
  residual: string;
  confidence: "high" | "medium" | "low";
  nextStep: string;
  toolNote: string;
};

type CycleState = {
  objective: string;
  phase: Phase;
  coherence: "High" | "Medium" | "Low";
  residual: string;
  serverSeq: number;
  transcript: Section[];
  traces: Trace[];
  units: KnowledgeUnit[];
  draft: RuntimeDraft | null;
  setObjective: (value: string) => void;
  commit: (input: {
    type: ActionType;
    note: string;
    gateApplied: Trace["gateApplied"];
    gateResult: Trace["gateResult"];
    decision?: "confirmed" | "denied";
  }) => void;
  setDraft: (draft: RuntimeDraft | null) => void;
  acceptUnit: () => void;
  advance: () => void;
  resetLive: () => void;
};

const ARCHIVE: KnowledgeUnit[] = [
  {
    id: "ku-archive-20261215",
    phase: "Refined",
    title: "Cycle 2026-12-15",
    body: "Erste vollständige IRRP-Runde zur Wirksamkeit progressiver Hypothesenverfeinerung. SoT v1.1, KU-001–KU-004.",
    residual: "Übertrag auf andere Domänen noch offen.",
    confidence: "high",
    at: "2026-12-15T18:00:00.000Z",
    archived: true,
  },
  {
    id: "ku-archive-20261216",
    phase: "Refined",
    title: "Cycle 2026-12-16",
    body: "Transfer der Verfeinerung auf eine KI-gestützte Literatur-SoT. SoT v1.2, KU-007–KU-009 (CKM, HDRI, residual uncertainty).",
    residual: "Wie Tool-Fehler in den nächsten Assess einfließen, ist noch nicht gemessen.",
    confidence: "high",
    at: "2026-12-16T10:00:00.000Z",
    archived: true,
  },
];

const SEED_TRANSCRIPT: Section[] = [
  {
    id: "sec-seed-context",
    sigil: "⫻context/domain:irrp-research",
    body: "Progressive Hypothesenverfeinerung als Mechanismus der Source of Truth. Primärsignal: @DeniOliK.",
  },
  {
    id: "sec-seed-obj",
    sigil: "⫻data/obj",
    body: "Den lebenden IRRP-Zyklus operationalisieren: Transcript bleibt SoT, Actions sind Mutationen, Envelopes sind Projektionen.",
  },
];

function initial(): Pick<
  CycleState,
  "objective" | "phase" | "coherence" | "residual" | "serverSeq" | "transcript" | "traces" | "units" | "draft"
> {
  return {
    objective:
      "Progressive Hypothesenverfeinerung in IRRP-Zyklen operationalisieren und als auditierbare Wissensspur halten.",
    phase: "Assess",
    coherence: "High",
    residual: "Tool-Robustheit und MeTA-Rückkopplung sind noch nicht an einer laufenden Spur gemessen.",
    serverSeq: 2,
    transcript: SEED_TRANSCRIPT,
    traces: [
      {
        id: "tr-seed",
        at: "2026-12-16T11:00:00.000Z",
        actionType: "phase/result",
        gateApplied: "none",
        gateResult: "pass",
        outcome: "seed",
        serverSeq: 2,
      },
    ],
    units: ARCHIVE,
    draft: null,
  };
}

export const useCycle = create<CycleState>()(
  persist(
    (set, get) => ({
      ...initial(),
      setObjective: (value) => set({ objective: value.slice(0, 600) }),
      commit: ({ type, note, gateApplied, gateResult, decision }) => {
        if (gateResult === "halt") {
          const serverSeq = get().serverSeq + 1;
          const trace: Trace = {
            id: nid("tr"),
            at: new Date().toISOString(),
            actionType: type,
            gateApplied,
            gateResult: "halt",
            outcome: "halted",
            serverSeq,
          };
          set({ serverSeq, traces: [trace, ...get().traces].slice(0, 40) });
          return;
        }
        const serverSeq = get().serverSeq + 1;
        const section = sectionFor(type, note, decision);
        const trace: Trace = {
          id: nid("tr"),
          at: new Date().toISOString(),
          actionType: type,
          gateApplied,
          gateResult: decision === "denied" ? "denied" : "pass",
          outcome: outcomeFor(type, decision),
          serverSeq,
        };
        const failed = get().traces.filter((t) => t.outcome === "failed").length + (trace.outcome === "failed" ? 1 : 0);
        set({
          serverSeq,
          transcript: [...get().transcript, section].slice(-24),
          traces: [trace, ...get().traces].slice(0, 40),
          coherence: failed >= 3 ? "Medium" : get().coherence,
          residual: type === "chat/toolCallFailed" ? section.body : get().residual,
        });
      },
      setDraft: (draft) => set({ draft }),
      acceptUnit: () => {
        const draft = get().draft;
        if (!draft) return;
        const unit: KnowledgeUnit = {
          id: nid("ku"),
          phase: get().phase,
          title: draft.insight.slice(0, 96),
          body: draft.insight,
          residual: draft.residual,
          confidence: draft.confidence,
          at: new Date().toISOString(),
        };
        const order: Phase[] = ["Assess", "Insights", "Hypotheses", "Testing", "Refined", "MetaReflect"];
        const idx = order.indexOf(get().phase);
        const phase = order[Math.min(idx + 1, order.length - 1)] ?? get().phase;
        set({
          units: [unit, ...get().units].slice(0, 24),
          draft: null,
          phase,
          residual: draft.residual || get().residual,
          coherence: draft.confidence === "low" ? "Medium" : "High",
        });
        get().commit({
          type: "phase/result",
          note: draft.insight,
          gateApplied: "consent",
          gateResult: "pass",
        });
      },
      advance: () => {
        const order: Phase[] = ["Assess", "Insights", "Hypotheses", "Testing", "Refined", "MetaReflect"];
        const idx = order.indexOf(get().phase);
        set({ phase: order[Math.min(idx + 1, order.length - 1)] ?? get().phase });
      },
      resetLive: () => {
        const archived = get().units.filter((u) => u.archived);
        set({ ...initial(), units: archived });
      },
    }),
    { name: "irrp-cycle-v1", skipHydration: true },
  ),
);

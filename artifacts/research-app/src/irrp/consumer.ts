/**
 * IRRP Audit Trace Consumer
 * Turns projector traces into research signals for the IRRP Space
 */

import type { AuditTraceFragment } from "../projector/index";

export interface IrrpSignal {
  phaseHint: "Assess" | "Insights" | "Hypotheses" | "Testing" | "Refined";
  payload: AuditTraceFragment;
  suggestedAction?: string;
}

export function consumeTrace(trace: AuditTraceFragment): IrrpSignal {
  // Example mapping
  if (trace.actionType.includes("toolCallFailed")) {
    return {
      phaseHint: "Assess",
      payload: trace,
      suggestedAction: "Investigate repeated tool failure pattern",
    };
  }
  return { phaseHint: "Insights", payload: trace };
}

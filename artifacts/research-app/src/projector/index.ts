/**
 * TranscriptProjector entry point
 * Implements the v0.2 specification
 * Transcript remains SoT
 */

export interface AhpAction {
  type: string;
  channel: string;
  payload: Record<string, unknown>;
  origin?: { clientId?: string; clientSeq?: number };
  clientDispatchable: boolean;
}

export interface AuditTraceFragment {
  timestamp: string;
  actionType: string;
  gateApplied?: "consent" | "KickGuard" | "none";
  gateResult?: "pass" | "halt";
  tasReference?: string;
  coherenceHint?: number;
  toolCallId?: string;
  outcome?: string;
}

export interface ProjectionResult {
  transcriptMutation: Record<string, unknown>;
  envelope: { channel: string; action: unknown; serverSeq: number };
  auditTrace: AuditTraceFragment;
}

// Stub — implement pure reducers + gates from transcript-projector-v0.2.kl.md
export function project(action: AhpAction, currentTranscript: unknown): ProjectionResult {
  // TODO: gate if clientDispatchable
  // TODO: pure reducer switch
  // TODO: emit envelope + auditTrace
  throw new Error("Not implemented — flesh out from v0.2 KickLang sketch");
}

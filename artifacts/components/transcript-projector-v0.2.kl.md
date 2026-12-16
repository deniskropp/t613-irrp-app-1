# ⫻component:TranscriptProjector v0.2
# OCS Infrastructure — Deepened AHP Actions → Canonical Transcript Projection
# Status: deepened 2026-12-16
# Position: MeTA → OCS → IRRP → TranscriptProjector → Live Transcript (SoT) → AHP Envelopes

## Purpose
Reference projection layer between AHP runtime and OCS Space.
Transforms AHP actions into pure, consent-gated mutations of the living KickLang transcript.
Emits AHP envelopes for multi-client synchronization and an audit trace for TAS lineage / IRRP epistemic consumption.

The Transcript remains the authoritative representation (Source of Truth).
Actions are mutation events. Envelopes are derived views.

## Layer Position
```
MeTA
  ↓
OCS
  ↓
IRRP          ← consumes Audit Trace (epistemic stream)
  ↓
TranscriptProjector   ← this component (infrastructure)
  ↓
Live Transcript (SoT)
  ↓
AHP Envelopes / Client Views
```

## Input Schema

```kicklang
⫻data/input:ahpAction
  type: string
  channel: URI
  payload: object
  origin: { clientId?: string, clientSeq?: number }
  clientDispatchable: boolean
```

## Output Schema

```kicklang
⫻data/output:projection
  transcriptMutation: object
  envelope: { channel: URI, action: object, serverSeq: number, origin?: object }
  auditTrace: AuditTraceFragment
```

```kicklang
⫻data/schema:AuditTraceFragment
  timestamp: string
  actionType: string
  gateApplied?: "consent" | "KickGuard" | none
  gateResult?: "pass" | "halt"
  tasReference?: string
  coherenceHint?: number
  toolCallId?: string          # when relevant
  outcome?: string             # e.g. "confirmed", "denied", "completed", "failed"
```

## Process Model

```
Action
  ↓
IF clientDispatchable THEN Gate (Consent / KickGuard)
  ↓
Pure Reducer
  ↓
Canonical Transcript Mutation
  ↓
Emit Envelope + Audit Trace
```

## Tool-Call State Machine (pure reducer coverage)

AHP tool-call lifecycle mapped to pure state transitions on the ToolCallResponsePart inside the active turn:

| AHP Action              | Client-dispatchable? | Pure Reducer Effect                          | Gate?          | Audit Outcome     |
|-------------------------|----------------------|----------------------------------------------|----------------|-------------------|
| chat/toolCallStart      | No                   | Create part, status = streaming              | —              | started           |
| chat/toolCallDelta      | No                   | Append partialInput / invocationMessage      | —              | streaming         |
| chat/toolCallReady      | No                   | status → pending-confirmation or running     | —              | ready             |
| chat/toolCallConfirmed  | Yes                  | status → running or cancelled                | KickGuard      | confirmed/denied  |
| chat/toolCallComplete   | No                   | status → completed, attach result            | —              | completed         |
| chat/toolCallFailed     | No                   | status → failed, attach error                | —              | failed            |
| chat/toolCallCancelled  | Yes / No             | status → cancelled                           | optional       | cancelled         |

First `chat/toolCallConfirmed` wins; subsequent ones are rejected by the Node before reducer.

## Input-Request Lifecycle

| AHP Action              | Client-dispatchable? | Pure Reducer Effect                          | Gate?          |
|-------------------------|----------------------|----------------------------------------------|----------------|
| chat/inputRequested     | No                   | Insert unresolved InputRequestResponsePart   | —              |
| chat/inputAnswerChanged | Yes                  | Update draft answers map on the part         | consent        |
| chat/inputCompleted     | Yes                  | Set response + final answers, resolve part   | KickGuard      |

Multi-client answer merging is pure (map union); resolution is gated.

## KickLang Module (deepened)

```kicklang
⫻module TranscriptProjector v0.2
TITLE AHP → Canonical Transcript Projection (deepened)
DESCRIPTION Infrastructure: consent-gated pure reducers projecting AHP actions onto living KickLang transcript + IRRP-ready audit trace

roleKickForge PLAN ExtractPurify
roleKickFlow PLAN SequenceProject
roleKickGuard PLAN ConsentDecide

⫻data/state:chatTranscript
  turns: Turn[]
  activeTurn?: ActiveTurn
  draft?: Message
  queuedMessages: PendingMessage[]

⫻logic/gate:beforeClientDispatchable
  IF action.clientDispatchable THEN
    ⫻cmd/gate consent "action-mutation"
    IF action.type in ["chat/toolCallConfirmed", "chat/inputCompleted"] THEN
      ⫻cmd/gate KickGuard "high-impact-confirm"
    IF halt THEN
      ⫻cmd/emit auditTrace {gateResult: "halt", actionType: action.type}
      ⫻cmd/halt

⫻logic/reducer:apply
  # pure server-originated
  IF action.type == "chat/delta" THEN
    pure-append content to responsePart[partId] in activeTurn
  ⫻logic/else IF action.type == "chat/responsePart" THEN
    pure-insert new part into activeTurn.responseParts
  ⫻logic/else IF action.type == "chat/toolCallStart" THEN
    pure-create ToolCallResponsePart status=streaming
  ⫻logic/else IF action.type == "chat/toolCallDelta" THEN
    pure-append partialInput
  ⫻logic/else IF action.type == "chat/toolCallReady" THEN
    pure-set status = pending-confirmation | running
  ⫻logic/else IF action.type == "chat/toolCallComplete" THEN
    pure-set status=completed + result
  ⫻logic/else IF action.type == "chat/toolCallFailed" THEN
    pure-set status=failed + error
  ⫻logic/else IF action.type == "chat/inputRequested" THEN
    pure-insert InputRequestResponsePart

  # post-gate client-dispatchable
  ⫻logic/else IF action.type == "chat/turnStarted" THEN
    insert activeTurn; consume queuedMessageId if present
    ⫻tas/block:exec KickForgeExtract message
  ⫻logic/else IF action.type == "chat/toolCallConfirmed" THEN
    pure-set status = running | cancelled according to decision
  ⫻logic/else IF action.type == "chat/inputCompleted" THEN
    pure-resolve InputRequestResponsePart with answers
  ⫻logic/else IF action.type == "chat/draftChanged" THEN
    pure-update draft

  # commit
  ⫻cmd/emit envelope {serverSeq: next, action}
  ⫻cmd/emit auditTrace {
    actionType: action.type
    gateApplied
    gateResult: "pass"
    tasReference
    toolCallId: payload.toolCallId?
    outcome
    coherenceHint
  }

⫻flow/reconcile
  client write-ahead → pendingActions
  on envelope: own echo → confirm; foreign → rebase pending on confirmedState
```

## IRRP Consumption Contract

The Audit Trace is designed as an epistemic stream for the IRRP Research Space:

- Tool-call outcomes (started / confirmed / completed / failed) become signals for Assess phase.
- Gate results (pass / halt) feed integrity and residual-uncertainty tracking.
- coherenceHint can be aggregated for Meta-Reflection Hook.
- Traces are append-only and lineage-compatible; IRRP does not mutate the projector.

Example IRRP signal mapping:
```
toolCallFailed (repeated on same tool type)
  → Assess: failure pattern
  → Insights: missing precondition or schema mismatch
  → Hypotheses: add retry / clarification step
  → Testing: validate in next cycle
  → Refined: KU on tool-robustness
```

## Invariants (unchanged + strengthened)

- Transcript is the sole canonical state inside the Space.
- Reducers are pure and deterministic.
- Consent and KickGuard gates sit strictly before client-dispatchable mutations.
- AHP envelopes are projections, never the source of truth.
- Audit Trace is append-only and IRRP-consumable without projector knowledge.
- First confirmation wins for tool calls (Node arbitrates before reducer).
- Component remains infrastructure.

## Open Extensions

- EmbodiedPipe / Berlin Node parallel channel hooks (do not mix into chat reducer)
- CoherenceMonitorBridge direct subscription on auditTrace stream
- Windowed delivery / credit for large tool results
- Explicit queuedMessages / steering consumption rules

---
Deepened to v0.2.
Transcript remains SoT. Projector supplies governed, auditable, IRRP-ready projection plane.

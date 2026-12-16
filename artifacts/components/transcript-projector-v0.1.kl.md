# ⫻component:TranscriptProjector v0.1
# OCS Infrastructure — AHP Actions → Canonical Transcript Projection
# Status: formalized 2026-12-16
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
IRRP          ← consumes Audit Trace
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
  type: string                    # e.g. "chat/turnStarted", "chat/delta", "chat/toolCallConfirmed"
  channel: URI                    # ahp-chat:/<cid> or ahp-session:/<uuid>
  payload: object                 # action-specific fields
  origin: { clientId?: string, clientSeq?: number }
  clientDispatchable: boolean     # true for turnStarted, toolCallConfirmed, draftChanged, inputCompleted, etc.
```

## Output Schema

```kicklang
⫻data/output:projection
  transcriptMutation: object      # pure update applied to chatTranscript
  envelope: {                     # AHP ActionEnvelope for subscribers
    channel: URI
    action: object
    serverSeq: number
    origin?: object
  }
  auditTrace: {                   # for TAS lineage and IRRP
    timestamp: string
    actionType: string
    gateApplied?: string          # "consent" | "KickGuard" | none
    gateResult?: "pass" | "halt"
    tasReference?: string         # optional ⫻tas/block id
    coherenceHint?: number
  }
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

Governance lives outside the pure reducer.
Server-originated actions (delta, responsePart, toolCallStart, turnComplete, …) pass through pure.
Client-dispatchable actions are gated first.

## KickLang Module Sketch

```kicklang
⫻module TranscriptProjector v0.1
TITLE AHP → Canonical Transcript Projection
DESCRIPTION Infrastructure component: consent-gated pure reducers projecting AHP actions onto living KickLang transcript

roleKickForge PLAN ExtractPurify
  CONSOLIDATE TAS-EXTRACT TAS-PURIFY
roleKickFlow PLAN SequenceProject
roleKickGuard PLAN ConsentDecide

⫻data/state:chatTranscript
  turns: Turn[]
  activeTurn?: ActiveTurn
  draft?: Message
  queuedMessages: PendingMessage[]
  # living protocol document — SoT inside the Space

⫻logic/gate:beforeClientDispatchable
  IF action.clientDispatchable THEN
    ⫻cmd/gate consent "action-mutation"
    IF action.type in ["chat/toolCallConfirmed", "chat/inputCompleted"] THEN
      ⫻cmd/gate KickGuard "high-impact-confirm"
    IF halt THEN
      ⫻cmd/emit auditTrace {gateResult: "halt"}
      ⫻cmd/halt

⫻logic/reducer:apply
  # pure cases (server-originated or post-gate)
  IF action.type == "chat/delta" THEN
    pure-append content to responsePart[partId] in activeTurn
  ⫻logic/else IF action.type == "chat/responsePart" THEN
    pure-insert new part into activeTurn.responseParts
  ⫻logic/else IF action.type startsWith "chat/toolCall" AND NOT clientDispatchable THEN
    pure-advance toolCall state machine
  ⫻logic/else IF action.type == "chat/turnStarted" THEN
    # post-gate
    insert activeTurn
    consume queuedMessageId if present
    ⫻tas/block:exec KickForgeExtract message
  ⫻logic/else IF action.type == "chat/draftChanged" THEN
    pure-update draft
  # … remaining pure cases follow same pattern

  # after successful mutation
  ⫻cmd/emit envelope {serverSeq: next, action}
  ⫻cmd/emit auditTrace {actionType, gateApplied, tasReference, coherenceHint}

⫻flow/reconcile
  client write-ahead → pendingActions
  on envelope: own echo → confirm; foreign → rebase pending on confirmedState
```

## Audit Trace Format (IRRP-ready)

Each committed mutation produces a structured trace fragment:

- actionType
- gateApplied / gateResult
- optional tasReference (links to three-agent-core step)
- timestamp + serverSeq
- coherenceHint (optional, for CoherenceMonitorBridge)

IRRP can later ingest these traces as research signals:
Assess tool-call patterns → Insights → Hypotheses → Testing → Refined KU/MKU.

## Invariants

- Transcript is the sole canonical state inside the Space.
- Reducers are pure and deterministic.
- Consent and KickGuard gates sit strictly before client-dispatchable mutations.
- AHP envelopes are projections, never the source of truth.
- Audit Trace is append-only and lineage-compatible with Meta-DNA / TAS.
- Component is infrastructure: IRRP and other Spaces consume the trace; they do not own the projector.

## Open Extensions

- Full tool-call state-machine coverage
- Explicit mapping of input-request lifecycle
- Custom channel hooks for EmbodiedPipe / Berlin Node (parallel, not mixed into chat reducer)
- CoherenceMonitorBridge integration points on auditTrace

---
Formalized as OCS infrastructure component.
Transcript remains SoT. Projector supplies the governed, auditable projection plane.

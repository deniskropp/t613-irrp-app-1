# Architecture

## Layers

```
MeTA
  ↓
OCS
  ↓
IRRP Research Space          ← consumes Audit Trace
  ↓
TranscriptProjector          ← this scaffold's core
  ↓
Live Transcript (SoT)
  ↓
AHP Envelopes / Client Views
  ↓
OCS Display (t484) or AHP Clients
```

## Responsibilities

| Component              | Owns                          | Does not own                  |
|------------------------|-------------------------------|-------------------------------|
| TranscriptProjector    | Pure reducers, gates, audit   | LLM calls, UI rendering       |
| IRRP Space             | Epistemic cycles, KU, MeTA    | Chat state, envelopes         |
| OCS Node / t484        | Authoritative transcript, Display | Projector logic itself     |
| AHP Clients            | Multi-surface subscription    | Canonical state               |

## Data Flow (simplified)

1. Client dispatches AHP action
2. Projector applies gate (if client-dispatchable)
3. Pure reducer mutates Transcript
4. Envelope broadcast + Audit Trace emitted
5. IRRP consumer reads Audit Trace
6. Display surfaces (t484 or AHP) render projections

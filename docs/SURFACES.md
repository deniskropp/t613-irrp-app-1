# Thin Surfaces — IRRP Cycle App

Realized projections on ×component:TranscriptProjector + IRRP.

## IRRP Cycle Viewer
`src/components/cycle-console.tsx`
- Living objective editor
- Phase stepper (Assess → … → MetaReflect)
- Transcript SoT with × sigils
- Consent / KickGuard gates for client-dispatchable actions
- Runtime phase execution (draft only; accept is explicit consent → KU + phase advance)
- Audit trail + residual uncertainty

## Tool-Robustness Monitor
Bar chart of trace outcomes (failed / gates / insights / MeTA / other) in the same console.

## Knowledge Unit Accumulator
List of live and archived KUs; accept from runtime draft seals a new unit.

## Living Objective Board
Inline editor for the evolving objective; residual shown with the audit trail.

## MeTA Reflection Hook
New action type `meta/reflect` (consent-gated) emits `×meta/reflect` section into the transcript. Supports the MeTA feedback layer (post-SoT meta-analysis → rule evolution → reseed).

## Audit Export
`generateAuditMarkdown` in `src/lib/projector.ts` + Download button produces an IRRP-ready Markdown package (objective, transcript, KUs, traces) for SoT ingestion or external cycles.

## Design Invariants
- Transcript = canonical SoT
- Projector = pure reducers + consent gates (realized client-side with server runtime for drafts)
- Audit Trace = IRRP epistemic stream
- No automatic mutation of SoT by the runtime
- Surfaces remain thin projections

# Hypotheses Phase — cycle-20261216

**Date**: 2026-12-16  
**Role**: KickForge (TAS-FORMULATE)  
**Consent Gate**: Auto (hypotheses are internal formulation; high-impact external mutation not required for this cycle)

## Testable Hypotheses

**H1**: Progressive / multi-pass literature metabolism (sliding windows that retain contradictions and update an evolving knowledge state) produces higher rates of validated hypotheses and greater robustness than one-shot literature snapshots when applied to AI-assisted SoT systems.

- Prediction: CKM-style or equivalent multi-pass methods will show ≥1.5× validated-hypothesis yield versus one-shot baselines on dated corpora.
- Success criterion: Authority literature reports statistically or practically significant gains in predictive validation or completeness.
- Failure criterion: No measurable advantage, or quality degradation under multi-pass.

**H2**: Treating hypotheses as organizational instruments (guiding search, defining verification criteria, and triggering gap-driven supplementation) transfers the progressive-focusing benefit of qualitative reflexive iteration into LLM-based research workflows without requiring domain-specific wet-lab validation.

- Prediction: Systems implementing gap-driven iteration will report measurable completeness or fact-density gains over direct search-then-summarize baselines.
- Success criterion: Documented improvements (e.g., completeness +10% or better) in peer-reviewed or pre-print evaluations.
- Failure criterion: Gap-driven loops add cost without quality benefit.

**H3**: Residual uncertainty can be operationalized in AI SoT systems by explicit null/unmeasured markers and contradiction flags (rather than forced averaging or deletion), preserving the constraint-retention property of qualitative progressive refinement.

- Prediction: Systems that surface contradictions and low-confidence claims will support more reliable subsequent refinement cycles.
- Success criterion: Design patterns or empirical results show improved auditability or reduced hallucination from retained uncertainty.
- Failure criterion: Explicit residual markers degrade user or agent performance.

## Prioritization

H1 and H2 are primary for this cycle (direct transfer test). H3 is secondary (alignment with primary input signal).

**Payload**: `×data/hypotheses` emitted.

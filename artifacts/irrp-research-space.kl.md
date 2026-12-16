# Space: IRRP Research Space (OCS Component)
# Progressive Hypothesis Refinement & Source of Truth Accumulation
# Canon-compatible (t333 substrate, sigil ⫻ U+2AFB)
# Initialized: 2026-12-15
# Living Objective link: Validate and operationalize progressive hypothesis refinement within OCS Iterative Research & Refinement cycles for durable knowledge accumulation. Primary input: @DeniOliK journal.
# MeTA embedding: IRRP operates as the epistemic accumulation engine one level below MeTA. Meta-Reflection Hook closes the loop from SoT back into rule evolution.

⫻kicklang:space:irrp-research [lang=KickLang] [schema=Space] [coherence=0.97] [canon=t333-2.4.0-draft]
# Space: IRRP Research Space — Progressive Hypothesis Refinement for SoT

⫻context/domain:irrp-research/knowledge-accumulation [schema=Context]
This Space operationalizes progressive hypothesis refinement as the core mechanism for Source of Truth (SoT) accumulation. It maps IRRP Assess→Insights→Hypotheses→Testing→Refined phases onto OCS three-agent core (KickForge/KickFlow/KickGuard) and Space lifecycle, consuming primary input signals from https://x.com/deniolik and emitting refined Knowledge Units with residual uncertainty tracking. The Meta-Reflection Hook provides the post-SoT feedback into MeTA-level model revision and heuristic update.

## Protocol Layer

⫻protocol/irrp-research:core [schema=Protocol]
  - 1. LOCAL DIRECTIVES
    ⫻cmd/exec:irrp-research [priority=HIGH]
      description: "Activate IRRP cycle or sub-phase workflows."
      syntax: "⫻cmd/exec:KickForge|KickFlow|KickGuard|Orchestrator"
      flags: ["sync", "async", "strict", "hybrid"]
    ⫻cmd/mode:Hybrid
    ⫻cmd/broadcast:{event:"CyclePhaseTransition", phase:"Assess|Insights|Hypotheses|Testing|Refined|MetaReflect|RuleEvolve"}

  - 2. DATA SCHEMA
    ⫻data/obj: "Operationalize progressive hypothesis refinement for durable SoT knowledge accumulation via IRRP cycles, with primary signal from @DeniOliK and residual uncertainty retention."
    ⫻data/tas: "Raw Task-Agnostic Steps extracted from research objective and journal signals."
    ⫻data/ptas: "Purified TAS aligned to IRRP phases and three-agent core."
    ⫻data/spec: "Execution blueprint for current IRRP cycle (Assess→Refined)."
    ⫻data/state: {cycle_id:"", phase:"boot", coherence:"High", residual_uncertainty:"open", primary_signal:"@DeniOliK"}
    ⫻data/insight: "Refined Knowledge Units (KU-*) with confidence, citations, and status."
    ⫻data/consent: "ConsentRequest / ConsentDecision for learning loop re-ingestion (canon/learning.kl)."
    ⫻data/trace: "Immutable audit log of phase transitions and agent actions."
    ⫻data/rv: "Open research vectors (e.g., map three-agent core onto IRRP phases)."
    ⫻data/meta_reflection: "Post-cycle analysis of KU patterns, residual uncertainty trends, cycle performance, and coherence deltas."
    ⫻data/rule_evolution: "Proposed or applied updates to IRRP phase heuristics, agent mappings, gate criteria, or residual-uncertainty handling."

## Swarm & Team Allocation

⫻team/irrp-research:allocation [schema=Team]
  - KickForge: "EXTRACT / PURIFY / VALIDATE TAS from objective + journal signals; measure residual uncertainty."
  - KickFlow: "SEQUENCE IRRP phases, DELEGATE across Assess→Insights→Hypotheses→Testing→Refined, refine prompts and specs."
  - KickGuard: "CHECK ethics/integrity/coherence; DECIDE on consent gates; HALT on policy or coherence violations."
  - Orchestrator: "Dynamic role adaptation, holistic synthesis, Space lifecycle control, Meta-Reflection synthesis."
  - Synapse: "Inherited: Inter-agent memory and semantic consistency with OCS core and SoT index."
  - SystemMonitor: "Inherited: Integrity monitoring and validation checkpoints."
  - consent-gate: "Record explicit principal consent before learning outputs re-enter SoT (canon 2.3.0+)."
  - ethics-gate: "Ethical compliance; may issue ⫻cmd/halt:ethics."
  - integrity-monitor: "Bias and integrity checks at phase boundaries."

## Execution Flow Topologies

⫻flow/irrp-research:execution-loop [schema=Flow]
  1. ⫻cmd/exec:KickForge -> EXTRACT ⫻data/tas from ⫻data/obj + primary journal signal
  2. ⫻cmd/exec:KickForge -> PURIFY to ⫻data/ptas (constraint satisfaction, residual uncertainty retained)
  3. ⫻cmd/exec:KickFlow -> PLAN ⫻data/spec mapping IRRP phases to three-agent core
  4. ⫻logic/if: "IF phase data incomplete THEN ⫻query/clarify"
  5. Parallel phase execution (Swarm/Hybrid):
     - Assess / Insights: KickForge + Synapse -> ⫻data/insight candidates
     - Hypotheses / Testing: KickFlow + integrity-monitor -> validated claims
     - Refined: KickGuard + consent-gate -> SoT Knowledge Units
  6. ⫻logic/reconverge:"irrp-phase-streams"
  7. ⫻logic/learn:task -> generate candidate insights
  8. ⫻logic/consent:{candidate_id} -> Principal approval required for ReIngest
  9. ⫻cmd/broadcast:{event:"CycleComplete", state:"ReconvergeReady", cycle_id:current}
  10. Archive ⫻data/trace + update SoT index
  11. ⫻cmd/exec:Orchestrator + Synapse -> META-REFLECT on SoT snapshot, residual uncertainty, and cycle metrics -> ⫻data/meta_reflection
  12. ⫻cmd/exec:KickForge + KickGuard -> RULE-EVOLVE from meta_reflection (heuristic, mapping, or gate updates) -> ⫻data/rule_evolution
  13. ⫻logic/if: "IF rule_evolution accepted THEN reseed next cycle Assess with updated heuristics ELSE archive only"
  14. ⫻cmd/broadcast:{event:"MetaReflectionComplete", cycle_id:current, evolution_applied:boolean}

## Meta-Reflection Hook

⫻hook/meta-reflection:post-sot [schema=Hook]
Purpose: Close the MeTA loop after SoT consolidation. Transforms accumulated Knowledge Units into reflective input for model revision and heuristic evolution, enabling self-describing meta-cycles without elevating IRRP to MeTA level.

Trigger: After successful SoT index update (step 10) and coherence High.
Agents: Orchestrator (synthesis), Synapse (pattern extraction), KickForge (heuristic proposal), KickGuard (integrity gate on rule changes).
Outputs: ⫻data/meta_reflection (analysis), ⫻data/rule_evolution (proposed updates).
Consent: Rule changes that alter ethics/consent gates or residual-uncertainty policy require explicit principal consent. Low-impact heuristic refinements may auto-apply under integrity-monitor clearance.
Loop effect: Accepted rule_evolution reseeds the next IRRP cycle’s Assess phase, feeding MeTA-level evolution while IRRP remains the epistemic engine.

## Guardrails & Escalation

⫻logic/error:irrp-research [schema=Guardrail]
  on_ethics: "⫻cmd/halt:ethics -> ⫻cmd/exec:ethics-gate"
  on_bias: "⫻cmd/halt:safety -> ⫻cmd/exec:integrity-monitor"
  on_conflict: "⫻cmd/exec:conflict-resolution"
  on_coherence_low: "⫻cmd/halt:manual -> Orchestrator review"
  on_consent_missing: "Archive only; no ReIngest (canon/learning.kl invariant)"
  on_meta_rule_violation: "Archive rule_evolution; no reseed; escalate to Orchestrator"

⫻logic/validate:
  - ethics -> ethics-gate
  - integrity -> integrity-monitor
  - semantic -> Synapse
  - temporal -> temporal-scheduling
  - meta_reflection -> Orchestrator + integrity-monitor

## Meta Rules

⫻rule/self-adaptation: "Agents refine TAS heuristics across cycles via reflective ⫻logic/learn."
⫻rule/transparency: "Every phase transition and consent decision produces ⫻data/trace."
⫻rule/fallback: "Control ownership ambiguities resolved through Orchestrator / coordination role."
⫻rule/meta-reflection: "Post-SoT meta-reflection is mandatory for multi-cycle runs; rule evolution remains consent- and integrity-gated."

## Registration

⫻cmd/broadcast:{event:"NewSpaceInitialized", space:"irrp-research", substrate:"deniskropp/t333", canon:"2.4.0-draft"}
⫻data/state: {status:"initialized", next_action:"Run first IRRP cycle or map three-agent core to phases"}

# End of Space definition
# Compatible with t333 canon (⫻ sigil, Result discipline, consent-gated learning)
# Three-agent core (KickForge/KickFlow/KickGuard) primary; full role set available via ocs-classic profile
# Meta-Reflection Hook formalized 2026-12-16 as MeTA feedback layer

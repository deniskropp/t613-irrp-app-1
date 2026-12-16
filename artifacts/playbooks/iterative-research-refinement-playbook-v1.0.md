---
name: iterative-research-refinement-playbook
description: OCS-compliant playbook for iterative research and refinement cycles (Assess → Insights → Hypotheses → Testing → Refined). Accumulates a living Source of Truth (SoT) knowledge base in the workspace while integrating internet research. Authority-first, consent-gated, TAS-driven.
metadata:
  version: "1.0.0"
  ocs: "v2.1"
  cluster:
    primary: kicklang-ocs
    secondary: tas-forecast
  interfaces:
    in: [obj, research_query, context_graph]
    out: [state, insight, sot_update]
  delegates_to: [KickForge, KickFlow, KickGuard]
  depends_on: [kicklang-meta-playbook, unified-playbook-schema, ocs-playbook-creation]
  consent_gate: required
  persist: true
  meta_dna:
    id: "IRRP-v1.0-2026-12-15"
    lineage: ["ocs-playbook-creation-framework", "kicklang-meta-playbook-v2.1", "scientific-method-iterative", "full-cycle-research"]
    activation_triggers: ["iterative research", "assess insights hypotheses testing refined", "knowledge base accumulation", "research refinement cycle"]
    three_agent_core: active
---

# Iterative Research & Refinement Playbook (IRRP) v1.0

**Meta-DNA ID**: IRRP-v1.0-2026-12-15  
**Created**: 2026-12-15  
**Status**: Active | Consent-gated | Workspace SoT Accumulator  
**Living Objective Alignment**: Supports matrix transformation via continuous knowledge refinement and co-agency with research artifacts.

## Key Concepts

Iterative research is a cyclical, adaptive process that evolves hypotheses and knowledge based on successive rounds of assessment, insight extraction, hypothesis formulation, empirical testing, and refinement. Unlike linear waterfall research, each cycle feeds the next, progressively refining the model of reality while accumulating a durable Source of Truth (SoT).

- **Assess**: Evaluate current knowledge state, literature, data gaps, and prior cycle outputs. Establish baseline and research vectors.
- **Insights**: Synthesize patterns, anomalies, and latent structures from assessed materials. Generate novel connections.
- **Hypotheses**: Formulate clear, testable, falsifiable claims grounded in insights. Specify predictions and success/failure criteria.
- **Testing**: Design and execute experiments, data collection, simulations, or literature validation. Gather evidence against hypotheses.
- **Refined**: Integrate results into the knowledge base. Update SoT, revise models, document residual uncertainty, and seed the next Assess phase.

**Source of Truth (SoT)**: A persistent, versioned knowledge base in the workspace (`/workspace/artifacts/knowledge-base/`) that accumulates validated insights, refined hypotheses, evidence trails, and citations. Internet research is ingested, purified, and linked into this SoT rather than remaining ephemeral.

**OCS Integration**: Cycles are expressed as TAS/PTAS graphs, orchestrated via KickLang Meta-Playbook patterns, monitored by CoherenceMonitorBridge, and gated by explicit consent for high-impact actions (external data fetch, model mutation, publication).

## Common Patterns

### Cycle Pattern (Core Loop)

```
Assess → Insights → Hypotheses → Testing → Refined → (loop or halt)
```

Each phase produces typed payloads (`×data/`) that become inputs to the next. The Refined phase always updates the workspace SoT and emits a coherence report.

### Knowledge Accumulation Pattern

1. Ingest external sources (web search, papers, datasets).
2. Extract atomic claims + evidence.
3. Cross-validate against existing SoT.
4. Purify into PTAS-compatible knowledge units.
5. Append to versioned SoT with lineage and confidence scores.
6. Trigger coherence check.

### Progressive Refinement Pattern

Hypotheses are refined across cycles rather than replaced. Early cycles produce broad hypotheses; later cycles increase specificity and confidence. Negative results are retained as valuable constraints.

### Consent Gate Pattern

- Low-impact (local SoT read/write, internal synthesis): auto-consent.
- High-impact (internet research that mutates public knowledge claims, external tool calls, model publication): explicit consent required before execution.

## Implementation Details

### TAS Decomposition (Canonical Cycle)

| Phase | TAS Primitive | Primary Role | Output Payload | SoT Action |
|-------|---------------|--------------|----------------|------------|
| Assess | TAS-EXTRACT + TAS-ASSESS | KickForge | `×data/tas_assess` | Snapshot current SoT |
| Insights | TAS-SYNTHESIZE | KickFlow | `×data/insight` | Append raw insights |
| Hypotheses | TAS-FORMULATE | KickForge | `×data/hypotheses` | Version hypotheses |
| Testing | TAS-VALIDATE / TAS-EXECUTE | KickFlow | `×data/evidence` | Log evidence trails |
| Refined | TAS-REFINE + TAS-PERSIST | KickGuard + Orchestrator | `×data/sot_update` | Commit refined SoT |

### KickLang Module (Reusable)

```kicklang
module IterativeResearchRefinement v1.0
TITLE Iterative Research & Refinement Cycle
DESCRIPTION Assess → Insights → Hypotheses → Testing → Refined with SoT accumulation

roleKickForge PLAN ForgeCore
  CONSOLIDATE GPTASe puTASe TAS-EXTRACT TAS-PURIFY TAS-VALIDATE TAS-MEASURE
roleKickFlow PLAN FlowCore
  CONSOLIDATE Lyra FizzLaMetta TAS-SEQUENCE TAS-ALIGN TAS-DELEGATE
roleKickGuard PLAN GuardCore
  CONSOLIDATE Dima SystemMonitor WePlan KickLaMetta

Stage1Assess:
  roleKickForge EXTRACT user_request context_graph sot_snapshot
  LINK Stage1Assess, produces, ×data/tas_assess
Stage2Insights:
  roleKickFlow SYNTHESIZE ×data/tas_assess
  LINK Stage2Insights, produces, ×data/insight
Stage3Hypotheses:
  roleKickForge FORMULATE ×data/insight
  LINK Stage3Hypotheses, produces, ×data/hypotheses
  IF consent_required THEN ×cmd/halt "Await human confirmation of hypotheses"
Stage4Testing:
  roleKickFlow EXECUTE ×data/hypotheses research_methods
  LINK Stage4Testing, produces, ×data/evidence
Stage5Refined:
  roleKickGuard REFINE ×data/evidence ×data/hypotheses sot_current
  LINK Stage5Refined, produces, ×data/sot_update
  roleOrchestrator PERSIST ×data/sot_update workspace_knowledge_base
logic:
  ×logic/loop until coherence_threshold_met OR max_cycles
  ×logic/error RECOVER log_and_continue OR ×cmd/halt
```

### Workspace SoT Structure

```
/workspace/artifacts/knowledge-base/
├── sot-index.md          # Living index of all knowledge units
├── cycles/               # Per-cycle artifacts
│   └── cycle-YYYYMMDD/
│       ├── assess.md
│       ├── insights.md
│       ├── hypotheses.md
│       ├── evidence.md
│       └── refined.md
├── citations/            # Authority-first sources
└── coherence-reports/    # CoherenceMonitorBridge outputs
```

### Internet Research Integration

- Use authority-first sources (peer-reviewed, primary documents, official standards).
- Ingest via web search → extract claims → purify against existing SoT → append with citation lineage.
- Never treat search snippets as final truth; always route through Assess → Insights → Hypotheses → Testing before SoT commit.

## Validation Methods

### Quality Checklist

- [ ] All five phases present and linked via typed payloads.
- [ ] Explicit consent gates on high-impact actions.
- [ ] SoT update is versioned, cited, and coherence-checked.
- [ ] Hypotheses are falsifiable with clear success/failure criteria.
- [ ] Negative evidence retained and used for refinement.
- [ ] Meta-DNA lineage recorded.
- [ ] KickLang module validates against 20-step Meta-Playbook payload chain (no placebo pipes).

### Coherence Requirements

- CoherenceMonitorBridge must report High before SoT commit.
- Residual uncertainty explicitly documented in Refined phase.
- Cross-cycle consistency checked against prior SoT snapshots.

### Validation Test Prompt

> Execute one full cycle of the Iterative Research & Refinement Playbook on the objective: "Validate the efficacy of progressive hypothesis refinement in qualitative research." Produce all phase artifacts, update the workspace SoT, and emit a coherence report. Confirm consent gates were respected.

## Authoritative References

- Iterative research as agile alternative to waterfall (indeemo.com, UXtweak, 2024–2025).
- Scientific method as iterative, fallible, cumulative process (NCBI Reproducibility & Replicability, Philosophy Institute research circle, full-cycle methodology).
- Progressive refinement of hypotheses (Engle, Conant & Greeno, 2007).
- Knowledge as aggregate, continuously refined (Science.org.au, Royal Society cumulative progress framework).
- OCS / KickLang Meta-Playbook v2.1 and Unified Playbook Schema (canonical internal sources).
- TAS decomposition and three-agent-core delegation patterns.

## OCS Extensions

- **Consent-gated execution**: High-impact research steps require explicit human confirmation.
- **Workspace SoT as primary persistence**: All refined knowledge lands in `/workspace/artifacts/knowledge-base/` with full lineage.
- **CoherenceMonitorBridge integration**: Every cycle ends with a coherence report before SoT commit.
- **Three-agent-core orchestration**: KickForge (extract/purify), KickFlow (sequence/delegate), KickGuard (check/decide/halt).
- **Recursive depth**: Cycles may nest or spawn parallel research vectors under Swarm mode.
- **Living Objective alignment**: Supports continuous matrix transformation through knowledge co-agency.

## Activation

Trigger with: "run iterative research cycle", "assess insights hypotheses testing refined", "accumulate knowledge base", or explicit playbook invocation.

**Next routing options**:
1. Register as persistent skill.
2. Run first cycle on a concrete research objective.
3. Extend with domain-specific research methods.
4. Integrate with existing OCS Node / TAS-FORECAST-CYCLE.

---
*Authority-first · Consent-gated · SoT-accumulating · Recursively improvable under OCS protocol.*

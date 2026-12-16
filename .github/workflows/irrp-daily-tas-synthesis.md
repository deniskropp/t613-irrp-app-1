---
on:
  schedule:
    - cron: '0 8 * * 1-5'  # weekdays at 08:00 UTC
  workflow_dispatch:

permissions:
  contents: read
  issues: write
  copilot-requests: write

network: defaults

tools:
  github:
    toolsets: [issues, contents]

safe-outputs:
  create-issue:

engine: copilot

---

# IRRP Daily TAS Synthesis

You are supporting the Iterative Research & Refinement Playbook (IRRP) cycle for the TranscriptProjector + research-app scaffold in this repository (t613).

## Context
- Canonical transcript remains the Source of Truth.
- ⫻component:TranscriptProjector (v0.2) provides consent-gated pure reducers and IRRP-ready audit traces.
- Thin surfaces (IRRP Cycle Viewer, Tool-Robustness Monitor, KU Accumulator, Living Objective Board) project from the projector.
- Primary external signal: @DeniOliK journal posts.
- Living objective evolves via meta-iterative TAS.

## Task
1. Review the current state of the research-app scaffold (src/projector/, src/irrp/, docs/, config/).
2. Note any open next-steps from README.md or ARCHITECTURE.md.
3. Propose a concise prioritized TAS block (3–5 atomic steps) for the next research cycle iteration.
4. Include coherence considerations and consent gates where relevant.
5. Reference relevant knowledge units or prior cycle outcomes if visible in repo notes.

Create a GitHub issue titled "IRRP Daily TAS — YYYY-MM-DD" with:
- The proposed TAS block in Markdown
- One-line living objective snapshot
- Suggested first action for the human architect
- Links to key files in the scaffold

Keep the issue concise, actionable, and grounded in OCS / KickLang patterns. Do not invent external data; use only repository contents and standard reasoning.

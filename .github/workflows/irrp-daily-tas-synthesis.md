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

You are supporting the Iterative Research & Refinement Playbook (IRRP) cycle for the research app in this repository (t613-irrp-app-1).

## Context
- Canonical transcript remains the Source of Truth.
- ×component:TranscriptProjector concepts are realized in `src/lib/projector.ts` (action types, consent/KickGuard gates, section/audit emission, audit Markdown helper).
- Thin surface: `src/components/cycle-console.tsx` (IRRP Cycle Viewer + Tool-Robustness Monitor + KU Accumulator + Living Objective + MeTA signal).
- State: `src/lib/store.ts` (Zustand persist, phase advance on KU accept).
- Runtime: `src/lib/runtime.functions.ts` (server function calling Grok for phase drafts; consent required to accept into SoT).
- Primary external signal: @DeniOliK journal posts.
- Living objective evolves via meta-iterative TAS.
- Export: Audit package Markdown (transcript + traces + KUs) available from the console for SoT ingestion.

## Task
1. Review the current state of the implementation (src/lib/projector.ts, src/components/cycle-console.tsx, src/lib/store.ts, src/lib/runtime.functions.ts).
2. Note any open next-steps or residual uncertainties visible in code comments or the living objective pattern.
3. Propose a concise prioritized TAS block (3–5 atomic steps) for the next research cycle iteration.
4. Include coherence considerations and consent gates where relevant.
5. Reference relevant knowledge units or prior cycle outcomes if visible.

Create a GitHub issue titled "IRRP Daily TAS — YYYY-MM-DD" with:
- The proposed TAS block in Markdown
- One-line living objective snapshot
- Suggested first action for the human architect
- Links to key files in the app

Keep the issue concise, actionable, and grounded in OCS / KickLang patterns. Do not invent external data; use only repository contents and standard reasoning.

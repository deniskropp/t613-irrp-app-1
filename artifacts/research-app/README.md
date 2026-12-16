# Research App Scaffold — TranscriptProjector + IRRP

Minimal, solid project scaffold for building a research application on top of:

- `⫻component:TranscriptProjector` (v0.2)
- IRRP Research Space
- Existing OCS Display surfaces (t484 QML / Kirigami / Console)
- AHP clients for multi-surface sync

The Transcript remains the Source of Truth.  
The Projector is infrastructure.  
Surfaces are thin projections.

## Directory Layout

```
research-app/
├── README.md                 ← this file
├── docs/
│   ├── ARCHITECTURE.md
│   └── DATA-FLOW.md
├── config/
│   └── app.config.yaml
├── src/
│   ├── projector/            ← TranscriptProjector implementation
│   │   ├── index.ts
│   │   ├── reducer.ts
│   │   └── audit.ts
│   ├── irrp/                 ← IRRP cycle consumer of audit traces
│   │   └── consumer.ts
│   └── display/              ← thin surface bindings (QML or AHP client)
│       └── README.md
├── scripts/
│   └── bootstrap.sh
└── package.json              ← optional TS/Node runtime
```

## Quick Start

```bash
cd research-app
# (optional) npm install
# Implement projector reducers in src/projector/
# Bind surfaces via t484 or AHP client
```

## Design Invariants

- Transcript = canonical SoT
- Projector = pure reducers + consent gates
- Audit Trace = IRRP epistemic stream
- No standalone app shell; surfaces live in OCS Display or AHP clients
- Runtime calls (LLM, tools) go through the Node

## Next Steps

1. Flesh out `src/projector/reducer.ts` from the v0.2 KickLang sketch
2. Wire Audit Trace → IRRP consumer
3. Expose first surface (IRRP Cycle Viewer or Tool-Robustness Monitor) via t484 Console / Kirigami
4. Add AHP client subscription for multi-surface continuity

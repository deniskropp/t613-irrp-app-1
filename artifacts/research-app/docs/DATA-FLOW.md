# Data Flow

## Action → Transcript → Envelope → Trace

```
AHP Action
  → Gate? (consent / KickGuard)
  → Pure Reducer
  → Transcript Mutation (SoT)
  → AHP Envelope (serverSeq)
  → AuditTraceFragment
       ↓
     IRRP Consumer
       ↓
     Knowledge Units / Meta-Reflection
```

## Surface Binding

- **t484 Console / Kirigami**: subscribe to Audit Trace or Space state via Node protocol
- **AHP Client**: subscribe to `ahp-chat:/<cid>` and `ahp-session:/<uuid>`
- Both remain thin; they do not own the Transcript

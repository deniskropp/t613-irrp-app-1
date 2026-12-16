import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import {
  AlertTriangle,
  Check,
  Download,
  Play,
  RotateCcw,
  ScrollText,
  ShieldCheck,
  X,
} from "lucide-react";
import { PHASES, gateFor, generateAuditMarkdown, type ActionType } from "@/lib/projector";
import { runPhase, type PhaseResult } from "@/lib/runtime.functions";
import { useCycle } from "@/lib/store";

const ACTIONS: { type: ActionType; label: string }[] = [
  { type: "chat/turnStarted", label: "Signal" },
  { type: "chat/delta", label: "Notiz" },
  { type: "chat/toolCallFailed", label: "Tool-Fehler" },
  { type: "chat/toolCallConfirmed", label: "Tool-Gate" },
  { type: "meta/reflect", label: "MeTA" },
];

export function CycleConsole() {
  const cycle = useCycle();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<ActionType | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let live = true;
    void useCycle.persist.rehydrate().finally(() => {
      if (live) setHydrated(true);
    });
    return () => {
      live = false;
    };
  }, []);

  const counts = useMemo(() => {
    const bucket = { failed: 0, confirmed: 0, insight: 0, meta: 0, other: 0 };
    for (const trace of cycle.traces) {
      if (trace.outcome === "failed") bucket.failed += 1;
      else if (trace.outcome === "confirmed" || trace.outcome === "denied") bucket.confirmed += 1;
      else if (trace.outcome === "insight") bucket.insight += 1;
      else if (trace.outcome === "meta") bucket.meta += 1;
      else bucket.other += 1;
    }
    return [
      { name: "Fehler", value: bucket.failed },
      { name: "Gates", value: bucket.confirmed },
      { name: "Insights", value: bucket.insight },
      { name: "MeTA", value: bucket.meta },
      { name: "Sonst", value: bucket.other },
    ];
  }, [cycle.traces]);

  function ask(type: ActionType) {
    const gate = gateFor(type);
    if (gate) {
      setPending(type);
      return;
    }
    cycle.commit({ type, note: note.trim(), gateApplied: "none", gateResult: "pass" });
    setNote("");
  }

  function resolve(result: "pass" | "halt" | "denied") {
    if (!pending) return;
    const gate = gateFor(pending) ?? "consent";
    cycle.commit({
      type: pending,
      note: note.trim(),
      gateApplied: gate,
      gateResult: result === "denied" ? "pass" : result,
      decision: result === "denied" ? "denied" : result === "pass" ? "confirmed" : undefined,
    });
    setPending(null);
    if (result !== "halt") setNote("");
  }

  async function executePhase() {
    setBusy(true);
    setError("");
    const transcript = cycle.transcript
      .slice(-8)
      .map((section) => `${section.sigil}\n${section.body}`)
      .join("\n\n");
    const response = await runPhase({
      data: {
        phase: cycle.phase,
        objective: cycle.objective,
        transcript,
        residual: cycle.residual,
      },
    });
    setBusy(false);
    if (!response.ok) {
      setError(response.error);
      return;
    }
    cycle.setDraft(response.result);
  }

  function downloadAudit() {
    const md = generateAuditMarkdown({
      objective: cycle.objective,
      phase: cycle.phase,
      coherence: cycle.coherence,
      residual: cycle.residual,
      transcript: cycle.transcript,
      units: cycle.units,
      traces: cycle.traces,
    });
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `irrp-audit-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-5 px-4 py-5 pb-28 sm:px-6">
      <header className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs tracking-[0.18em] text-teal uppercase">⫻ OCS · IRRP</p>
          <h1 className="mt-1 text-3xl font-semibold text-fg">IRRP Cycle</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Transcript ist die Wahrheit. Die Runtime schreibt nur einen Entwurf. Übernahme bleibt ein Consent.
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-2 font-mono text-xs">
          <Stat label="Phase" value={cycle.phase} />
          <Stat label="Kohärenz" value={hydrated ? cycle.coherence : "High"} />
          <Stat label="Seq" value={String(cycle.serverSeq)} />
        </dl>
      </header>

      <ol className="flex gap-2 overflow-x-auto pb-1">
        {PHASES.map((phase, index) => {
          const current = PHASES.indexOf(cycle.phase);
          const state = index < current ? "done" : index === current ? "now" : "wait";
          return (
            <li
              key={phase}
              className={
                "shrink-0 rounded-full border px-3 py-2 font-mono text-xs " +
                (state === "now"
                  ? "border-teal bg-teal-dim text-teal"
                  : state === "done"
                    ? "border-line bg-surface text-fg"
                    : "border-line text-muted")
              }
            >
              {index + 1} {phase}
            </li>
          );
        })}
      </ol>

      <label className="block">
        <span className="font-mono text-xs tracking-wide text-muted uppercase">Lebendes Ziel</span>
        <textarea
          value={cycle.objective}
          onChange={(event) => cycle.setObjective(event.target.value)}
          rows={2}
          className="mt-2 w-full resize-none rounded-card border border-line bg-surface px-3 py-3 text-sm text-fg outline-none focus:border-teal"
        />
      </label>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <section className="rounded-card border border-line bg-surface">
          <header className="flex items-center gap-2 border-b border-line px-4 py-3">
            <ScrollText className="size-4 text-teal" aria-hidden="true" />
            <h2 className="text-base font-semibold">Transcript · SoT</h2>
          </header>
          <ul className="flex max-h-[28rem] flex-col gap-3 overflow-auto px-4 py-4">
            {cycle.transcript.map((section) => (
              <li key={section.id} className="border-l-2 border-teal pl-3">
                <p className="font-mono text-xs text-teal">{section.sigil}</p>
                <p className="mt-1 text-sm text-fg">{section.body}</p>
              </li>
            ))}
          </ul>
          <div className="border-t border-line p-3">
            <label className="sr-only" htmlFor="signal-note">
              Notiz zur nächsten Aktion
            </label>
            <textarea
              id="signal-note"
              value={note}
              onChange={(event) => setNote(event.target.value.slice(0, 400))}
              rows={2}
              placeholder="Notiz für die nächste Mutation"
              className="w-full resize-none rounded-card border border-line bg-bg px-3 py-2 text-sm text-fg outline-none focus:border-teal"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {ACTIONS.map((action) => (
                <button
                  key={action.type}
                  type="button"
                  disabled={!hydrated}
                  onClick={() => ask(action.type)}
                  className="min-h-11 rounded-full border border-line bg-panel px-3 text-sm text-fg hover:border-teal disabled:opacity-50"
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-4">
          <section className="rounded-card border border-line bg-panel p-4">
            <h2 className="text-base font-semibold">Runtime · {cycle.phase}</h2>
            <p className="mt-1 text-sm text-muted">
              Ein Aufruf, von dir ausgelöst. Die Antwort wird nicht automatisch ins SoT geschrieben.
            </p>
            <button
              type="button"
              onClick={() => void executePhase()}
              disabled={busy || !hydrated}
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-teal px-4 text-sm font-semibold text-ink disabled:opacity-60"
            >
              <Play className="size-4" aria-hidden="true" />
              {busy ? "Läuft…" : "Phase ausführen"}
            </button>
            {error ? (
              <p className="mt-3 flex items-start gap-2 text-sm text-amber" role="alert">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {error}
              </p>
            ) : null}
            {cycle.draft ? <DraftCard draft={cycle.draft} onAccept={cycle.acceptUnit} onDrop={() => cycle.setDraft(null)} /> : null}
          </section>

          <section className="rounded-card border border-line bg-surface p-4">
            <h2 className="text-base font-semibold">Tool-Robustheit</h2>
            <div className="mt-3 h-28">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={counts} barSize={18}>
                  <XAxis dataKey="name" tick={{ fill: "var(--color-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis hide allowDecimals={false} />
                  <Bar dataKey="value" fill="var(--color-teal)" radius={4} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-card border border-line bg-surface">
          <header className="border-b border-line px-4 py-3">
            <h2 className="text-base font-semibold">Knowledge Units</h2>
          </header>
          <ul className="flex max-h-80 flex-col gap-3 overflow-auto px-4 py-4">
            {cycle.units.map((unit) => (
              <li key={unit.id} className="rounded-card border border-line bg-bg px-3 py-3">
                <p className="font-mono text-xs text-muted">
                  {unit.archived ? "Archiv" : "Live"} · {unit.phase} · {unit.confidence}
                </p>
                <p className="mt-1 text-sm font-semibold text-fg">{unit.title}</p>
                <p className="mt-1 text-sm text-muted">{unit.body}</p>
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-card border border-line bg-surface">
          <header className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-base font-semibold">Audit-Spur</h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={downloadAudit}
                className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-fg"
                title="IRRP-ready Markdown export"
              >
                <Download className="size-4" aria-hidden="true" />
                Export
              </button>
              <button
                type="button"
                onClick={cycle.resetLive}
                className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-fg"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Zurücksetzen
              </button>
            </div>
          </header>
          <ul className="flex max-h-80 flex-col gap-2 overflow-auto px-4 py-4 font-mono text-xs">
            {cycle.traces.map((trace) => (
              <li key={trace.id} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2 text-muted">
                <span className="text-fg">{trace.actionType}</span>
                <span>
                  {trace.gateApplied} · {trace.gateResult} · {trace.outcome} · #{trace.serverSeq}
                </span>
              </li>
            ))}
          </ul>
          <p className="px-4 pb-4 text-sm text-muted">Restunsicherheit: {cycle.residual}</p>
        </article>
      </section>

      {pending ? (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-ink/70 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="gate-title">
          <div className="w-full max-w-md rounded-card border border-line bg-surface p-5">
            <div className="flex items-center gap-2 text-amber">
              <ShieldCheck className="size-5" aria-hidden="true" />
              <h2 id="gate-title" className="text-lg font-semibold text-fg">
                {gateFor(pending) === "KickGuard" ? "KickGuard" : "Consent"}
              </h2>
            </div>
            <p className="mt-2 text-sm text-muted">
              State Transition = Authorization + Consent + Pure Mutation. Ohne Gate bleibt der Transcript unverändert.
            </p>
            <p className="mt-3 font-mono text-xs text-teal">{pending}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => resolve("pass")} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-teal px-4 text-sm font-semibold text-ink">
                <Check className="size-4" aria-hidden="true" />
                Freigeben
              </button>
              {gateFor(pending) === "KickGuard" ? (
                <button type="button" onClick={() => resolve("denied")} className="min-h-11 rounded-full border border-line px-4 text-sm text-fg">
                  Ablehnen
                </button>
              ) : null}
              <button type="button" onClick={() => resolve("halt")} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber px-4 text-sm text-amber">
                <X className="size-4" aria-hidden="true" />
                Halt
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border border-line bg-surface px-3 py-2">
      <dt className="text-muted">{label}</dt>
      <dd className="mt-1 text-sm text-fg tabular-nums">{value}</dd>
    </div>
  );
}

function DraftCard({
  draft,
  onAccept,
  onDrop,
}: {
  draft: PhaseResult;
  onAccept: () => void;
  onDrop: () => void;
}) {
  return (
    <div className="mt-4 rounded-card border border-teal bg-bg p-3">
      <p className="font-mono text-xs text-teal uppercase">Entwurf · nicht im SoT</p>
      <p className="mt-2 text-sm text-fg">{draft.insight}</p>
      <p className="mt-2 text-sm text-muted">Rest: {draft.residual || "—"}</p>
      <p className="mt-1 text-sm text-muted">Nächster Schritt: {draft.nextStep || "—"}</p>
      {draft.toolNote ? <p className="mt-1 text-sm text-muted">Tool: {draft.toolNote}</p> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onAccept} className="min-h-11 rounded-full bg-teal px-4 text-sm font-semibold text-ink">
          Als KU übernehmen
        </button>
        <button type="button" onClick={onDrop} className="min-h-11 rounded-full border border-line px-4 text-sm text-fg">
          Verwerfen
        </button>
      </div>
    </div>
  );
}

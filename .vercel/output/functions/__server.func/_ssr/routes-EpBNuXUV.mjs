import { i as __toESM } from "../_runtime.mjs";
import { Gt as require_react, y as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as ResponsiveContainer, i as Bar, n as YAxis, r as XAxis, t as BarChart } from "../_libs/recharts+[...].mjs";
import { a as RotateCcw, i as ScrollText, n as TriangleAlert, o as Play, r as ShieldCheck, s as Check, t as X } from "../_libs/lucide-react.mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-EpBNuXUV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PHASES = [
	"Assess",
	"Insights",
	"Hypotheses",
	"Testing",
	"Refined",
	"MetaReflect"
];
function gateFor(type) {
	if (type === "chat/toolCallConfirmed") return "KickGuard";
	if (type === "chat/turnStarted") return "consent";
	return null;
}
var seq = 0;
function nid(prefix) {
	seq += 1;
	return `${prefix}-${Date.now().toString(36)}-${seq}`;
}
function sectionFor(type, note, decision) {
	if (type === "chat/turnStarted") return {
		id: nid("sec"),
		sigil: "⫻data/signal",
		body: note || "Neues Forschungssignal."
	};
	if (type === "chat/delta") return {
		id: nid("sec"),
		sigil: "⫻data/note",
		body: note || "Anmerkung am Transcript."
	};
	if (type === "chat/toolCallFailed") return {
		id: nid("sec"),
		sigil: "⫻data/tool",
		body: note || "Tool-Aufruf fehlgeschlagen. Muster für Assess."
	};
	if (type === "chat/toolCallConfirmed") return {
		id: nid("sec"),
		sigil: "⫻data/tool",
		body: decision === "denied" ? "KickGuard: Tool abgelehnt." : note || "KickGuard: Tool bestätigt."
	};
	return {
		id: nid("sec"),
		sigil: "⫻data/insight",
		body: note
	};
}
function outcomeFor(type, decision) {
	if (type === "chat/toolCallFailed") return "failed";
	if (type === "chat/toolCallConfirmed") return decision === "denied" ? "denied" : "confirmed";
	if (type === "phase/result") return "insight";
	if (type === "chat/turnStarted") return "started";
	return "noted";
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
function clip(value, max) {
	return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}
var runPhase = createServerFn({ method: "POST" }).validator((input) => {
	const data = input ?? {};
	return {
		phase: clip(data.phase, 40),
		objective: clip(data.objective, 700),
		transcript: clip(data.transcript, 3500),
		residual: clip(data.residual, 500)
	};
}).handler(createSsrRpc("aff73232749e14e79e21051a2cceef939678ad9897bd7d3310f29e959c47046b"));
var ARCHIVE = [{
	id: "ku-archive-20261215",
	phase: "Refined",
	title: "Cycle 2026-12-15",
	body: "Erste vollständige IRRP-Runde zur Wirksamkeit progressiver Hypothesenverfeinerung. SoT v1.1, KU-001–KU-004.",
	residual: "Übertrag auf andere Domänen noch offen.",
	confidence: "high",
	at: "2026-12-15T18:00:00.000Z",
	archived: true
}, {
	id: "ku-archive-20261216",
	phase: "Refined",
	title: "Cycle 2026-12-16",
	body: "Transfer der Verfeinerung auf eine KI-gestützte Literatur-SoT. SoT v1.2, KU-007–KU-009 (CKM, HDRI, residual uncertainty).",
	residual: "Wie Tool-Fehler in den nächsten Assess einfließen, ist noch nicht gemessen.",
	confidence: "high",
	at: "2026-12-16T10:00:00.000Z",
	archived: true
}];
var SEED_TRANSCRIPT = [{
	id: "sec-seed-context",
	sigil: "⫻context/domain:irrp-research",
	body: "Progressive Hypothesenverfeinerung als Mechanismus der Source of Truth. Primärsignal: @DeniOliK."
}, {
	id: "sec-seed-obj",
	sigil: "⫻data/obj",
	body: "Den lebenden IRRP-Zyklus operationalisieren: Transcript bleibt SoT, Actions sind Mutationen, Envelopes sind Projektionen."
}];
function initial() {
	return {
		objective: "Progressive Hypothesenverfeinerung in IRRP-Zyklen operationalisieren und als auditierbare Wissensspur halten.",
		phase: "Assess",
		coherence: "High",
		residual: "Tool-Robustheit und MeTA-Rückkopplung sind noch nicht an einer laufenden Spur gemessen.",
		serverSeq: 2,
		transcript: SEED_TRANSCRIPT,
		traces: [{
			id: "tr-seed",
			at: "2026-12-16T11:00:00.000Z",
			actionType: "phase/result",
			gateApplied: "none",
			gateResult: "pass",
			outcome: "seed",
			serverSeq: 2
		}],
		units: ARCHIVE,
		draft: null
	};
}
var useCycle = create()(persist((set, get) => ({
	...initial(),
	setObjective: (value) => set({ objective: value.slice(0, 600) }),
	commit: ({ type, note, gateApplied, gateResult, decision }) => {
		if (gateResult === "halt") {
			const serverSeq = get().serverSeq + 1;
			set({
				serverSeq,
				traces: [{
					id: nid("tr"),
					at: (/* @__PURE__ */ new Date()).toISOString(),
					actionType: type,
					gateApplied,
					gateResult: "halt",
					outcome: "halted",
					serverSeq
				}, ...get().traces].slice(0, 40)
			});
			return;
		}
		const serverSeq = get().serverSeq + 1;
		const section = sectionFor(type, note, decision);
		const trace = {
			id: nid("tr"),
			at: (/* @__PURE__ */ new Date()).toISOString(),
			actionType: type,
			gateApplied,
			gateResult: decision === "denied" ? "denied" : "pass",
			outcome: outcomeFor(type, decision),
			serverSeq
		};
		const failed = get().traces.filter((t) => t.outcome === "failed").length + (trace.outcome === "failed" ? 1 : 0);
		set({
			serverSeq,
			transcript: [...get().transcript, section].slice(-24),
			traces: [trace, ...get().traces].slice(0, 40),
			coherence: failed >= 3 ? "Medium" : get().coherence,
			residual: type === "chat/toolCallFailed" ? section.body : get().residual
		});
	},
	setDraft: (draft) => set({ draft }),
	acceptUnit: () => {
		const draft = get().draft;
		if (!draft) return;
		const unit = {
			id: nid("ku"),
			phase: get().phase,
			title: draft.insight.slice(0, 96),
			body: draft.insight,
			residual: draft.residual,
			confidence: draft.confidence,
			at: (/* @__PURE__ */ new Date()).toISOString()
		};
		const order = [
			"Assess",
			"Insights",
			"Hypotheses",
			"Testing",
			"Refined",
			"MetaReflect"
		];
		const idx = order.indexOf(get().phase);
		const phase = order[Math.min(idx + 1, order.length - 1)] ?? get().phase;
		set({
			units: [unit, ...get().units].slice(0, 24),
			draft: null,
			phase,
			residual: draft.residual || get().residual,
			coherence: draft.confidence === "low" ? "Medium" : "High"
		});
		get().commit({
			type: "phase/result",
			note: draft.insight,
			gateApplied: "consent",
			gateResult: "pass"
		});
	},
	advance: () => {
		const order = [
			"Assess",
			"Insights",
			"Hypotheses",
			"Testing",
			"Refined",
			"MetaReflect"
		];
		const idx = order.indexOf(get().phase);
		set({ phase: order[Math.min(idx + 1, order.length - 1)] ?? get().phase });
	},
	resetLive: () => {
		const archived = get().units.filter((u) => u.archived);
		set({
			...initial(),
			units: archived
		});
	}
}), {
	name: "irrp-cycle-v1",
	skipHydration: true
}));
var ACTIONS = [
	{
		type: "chat/turnStarted",
		label: "Signal"
	},
	{
		type: "chat/delta",
		label: "Notiz"
	},
	{
		type: "chat/toolCallFailed",
		label: "Tool-Fehler"
	},
	{
		type: "chat/toolCallConfirmed",
		label: "Tool-Gate"
	}
];
function CycleConsole() {
	const cycle = useCycle();
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(null);
	const [hydrated, setHydrated] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let live = true;
		useCycle.persist.rehydrate().finally(() => {
			if (live) setHydrated(true);
		});
		return () => {
			live = false;
		};
	}, []);
	const counts = (0, import_react.useMemo)(() => {
		const bucket = {
			failed: 0,
			confirmed: 0,
			insight: 0,
			other: 0
		};
		for (const trace of cycle.traces) if (trace.outcome === "failed") bucket.failed += 1;
		else if (trace.outcome === "confirmed" || trace.outcome === "denied") bucket.confirmed += 1;
		else if (trace.outcome === "insight") bucket.insight += 1;
		else bucket.other += 1;
		return [
			{
				name: "Fehler",
				value: bucket.failed
			},
			{
				name: "Gates",
				value: bucket.confirmed
			},
			{
				name: "Insights",
				value: bucket.insight
			},
			{
				name: "Sonst",
				value: bucket.other
			}
		];
	}, [cycle.traces]);
	function ask(type) {
		if (gateFor(type)) {
			setPending(type);
			return;
		}
		cycle.commit({
			type,
			note: note.trim(),
			gateApplied: "none",
			gateResult: "pass"
		});
		setNote("");
	}
	function resolve(result) {
		if (!pending) return;
		const gate = gateFor(pending) ?? "consent";
		cycle.commit({
			type: pending,
			note: note.trim(),
			gateApplied: gate,
			gateResult: result === "denied" ? "pass" : result,
			decision: result === "denied" ? "denied" : result === "pass" ? "confirmed" : void 0
		});
		setPending(null);
		if (result !== "halt") setNote("");
	}
	async function executePhase() {
		setBusy(true);
		setError("");
		const transcript = cycle.transcript.slice(-8).map((section) => `${section.sigil}\n${section.body}`).join("\n\n");
		const response = await runPhase({ data: {
			phase: cycle.phase,
			objective: cycle.objective,
			transcript,
			residual: cycle.residual
		} });
		setBusy(false);
		if (!response.ok) {
			setError(response.error);
			return;
		}
		cycle.setDraft(response.result);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-5 px-4 py-5 pb-28 sm:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-xs tracking-[0.18em] text-teal uppercase",
						children: "⫻ OCS · IRRP"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-1 text-3xl font-semibold text-fg",
						children: "IRRP Cycle"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 max-w-xl text-sm text-muted",
						children: "Transcript ist die Wahrheit. Die Runtime schreibt nur einen Entwurf. Übernahme bleibt ein Consent."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "grid grid-cols-3 gap-2 font-mono text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Phase",
							value: cycle.phase
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Kohärenz",
							value: hydrated ? cycle.coherence : "High"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Seq",
							value: String(cycle.serverSeq)
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "flex gap-2 overflow-x-auto pb-1",
				children: PHASES.map((phase, index) => {
					const current = PHASES.indexOf(cycle.phase);
					const state = index < current ? "done" : index === current ? "now" : "wait";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "shrink-0 rounded-full border px-3 py-2 font-mono text-xs " + (state === "now" ? "border-teal bg-teal-dim text-teal" : state === "done" ? "border-line bg-surface text-fg" : "border-line text-muted"),
						children: [
							index + 1,
							" ",
							phase
						]
					}, phase);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-xs tracking-wide text-muted uppercase",
					children: "Lebendes Ziel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: cycle.objective,
					onChange: (event) => cycle.setObjective(event.target.value),
					rows: 2,
					className: "mt-2 w-full resize-none rounded-card border border-line bg-surface px-3 py-3 text-sm text-fg outline-none focus:border-teal"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-card border border-line bg-surface",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
							className: "flex items-center gap-2 border-b border-line px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollText, {
								className: "size-4 text-teal",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-base font-semibold",
								children: "Transcript · SoT"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "flex max-h-[28rem] flex-col gap-3 overflow-auto px-4 py-4",
							children: cycle.transcript.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "border-l-2 border-teal pl-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-mono text-xs text-teal",
									children: section.sigil
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-fg",
									children: section.body
								})]
							}, section.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-t border-line p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "sr-only",
									htmlFor: "signal-note",
									children: "Notiz zur nächsten Aktion"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									id: "signal-note",
									value: note,
									onChange: (event) => setNote(event.target.value.slice(0, 400)),
									rows: 2,
									placeholder: "Notiz für die nächste Mutation",
									className: "w-full resize-none rounded-card border border-line bg-bg px-3 py-2 text-sm text-fg outline-none focus:border-teal"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 flex flex-wrap gap-2",
									children: ACTIONS.map((action) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: !hydrated,
										onClick: () => ask(action.type),
										className: "min-h-11 rounded-full border border-line bg-panel px-3 text-sm text-fg hover:border-teal disabled:opacity-50",
										children: action.label
									}, action.type))
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-card border border-line bg-panel p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "text-base font-semibold",
								children: ["Runtime · ", cycle.phase]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: "Ein Aufruf, von dir ausgelöst. Die Antwort wird nicht automatisch ins SoT geschrieben."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void executePhase(),
								disabled: busy || !hydrated,
								className: "mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-teal px-4 text-sm font-semibold text-ink disabled:opacity-60",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
									className: "size-4",
									"aria-hidden": "true"
								}), busy ? "Läuft…" : "Phase ausführen"]
							}),
							error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 flex items-start gap-2 text-sm text-amber",
								role: "alert",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
									className: "mt-0.5 size-4 shrink-0",
									"aria-hidden": "true"
								}), error]
							}) : null,
							cycle.draft ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DraftCard, {
								draft: cycle.draft,
								onAccept: cycle.acceptUnit,
								onDrop: () => cycle.setDraft(null)
							}) : null
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-card border border-line bg-surface p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold",
							children: "Tool-Robustheit"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 h-28",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
									data: counts,
									barSize: 18,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
											dataKey: "name",
											tick: {
												fill: "var(--color-muted)",
												fontSize: 11
											},
											axisLine: false,
											tickLine: false
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
											hide: true,
											allowDecimals: false
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
											dataKey: "value",
											fill: "var(--color-teal)",
											radius: 4
										})
									]
								})
							})
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-card border border-line bg-surface",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
						className: "border-b border-line px-4 py-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold",
							children: "Knowledge Units"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "flex max-h-80 flex-col gap-3 overflow-auto px-4 py-4",
						children: cycle.units.map((unit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-card border border-line bg-bg px-3 py-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-mono text-xs text-muted",
									children: [
										unit.archived ? "Archiv" : "Live",
										" · ",
										unit.phase,
										" · ",
										unit.confidence
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm font-semibold text-fg",
									children: unit.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted",
									children: unit.body
								})
							]
						}, unit.id))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-card border border-line bg-surface",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
							className: "flex items-center justify-between border-b border-line px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-base font-semibold",
								children: "Audit-Spur"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: cycle.resetLive,
								className: "inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-fg",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
									className: "size-4",
									"aria-hidden": "true"
								}), "Zurücksetzen"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "flex max-h-80 flex-col gap-2 overflow-auto px-4 py-4 font-mono text-xs",
							children: cycle.traces.map((trace) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2 text-muted",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-fg",
									children: trace.actionType
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									trace.gateApplied,
									" · ",
									trace.gateResult,
									" · ",
									trace.outcome,
									" · #",
									trace.serverSeq
								] })]
							}, trace.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "px-4 pb-4 text-sm text-muted",
							children: ["Restunsicherheit: ", cycle.residual]
						})
					]
				})]
			}),
			pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-20 flex items-end justify-center bg-ink/70 p-4 sm:items-center",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "gate-title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-card border border-line bg-surface p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-amber",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
								className: "size-5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "gate-title",
								className: "text-lg font-semibold text-fg",
								children: gateFor(pending) === "KickGuard" ? "KickGuard" : "Consent"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: "State Transition = Authorization + Consent + Pure Mutation. Ohne Gate bleibt der Transcript unverändert."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 font-mono text-xs text-teal",
							children: pending
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => resolve("pass"),
									className: "inline-flex min-h-11 items-center gap-2 rounded-full bg-teal px-4 text-sm font-semibold text-ink",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
										className: "size-4",
										"aria-hidden": "true"
									}), "Freigeben"]
								}),
								gateFor(pending) === "KickGuard" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => resolve("denied"),
									className: "min-h-11 rounded-full border border-line px-4 text-sm text-fg",
									children: "Ablehnen"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => resolve("halt"),
									className: "inline-flex min-h-11 items-center gap-2 rounded-full border border-amber px-4 text-sm text-amber",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
										className: "size-4",
										"aria-hidden": "true"
									}), "Halt"]
								})
							]
						})
					]
				})
			}) : null
		]
	});
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-card border border-line bg-surface px-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "mt-1 text-sm text-fg tabular-nums",
			children: value
		})]
	});
}
function DraftCard({ draft, onAccept, onDrop }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 rounded-card border border-teal bg-bg p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-xs text-teal uppercase",
				children: "Entwurf · nicht im SoT"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-fg",
				children: draft.insight
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted",
				children: ["Rest: ", draft.residual || "—"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: ["Nächster Schritt: ", draft.nextStep || "—"]
			}),
			draft.toolNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: ["Tool: ", draft.toolNote]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onAccept,
					className: "min-h-11 rounded-full bg-teal px-4 text-sm font-semibold text-ink",
					children: "Als KU übernehmen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onDrop,
					className: "min-h-11 rounded-full border border-line px-4 text-sm text-fg",
					children: "Verwerfen"
				})]
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CycleConsole, {});
}
export { Home as component };

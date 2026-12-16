import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/runtime.functions-gjU6beNN.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var EMPTY = {
	insight: "",
	residual: "",
	confidence: "medium",
	nextStep: "",
	toolNote: ""
};
function clip(value, max) {
	return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}
function asConfidence(value) {
	return value === "high" || value === "low" ? value : "medium";
}
var runPhase_createServerFn_handler = createServerRpc({
	id: "aff73232749e14e79e21051a2cceef939678ad9897bd7d3310f29e959c47046b",
	name: "runPhase",
	filename: "src/lib/runtime.functions.ts"
}, (opts) => runPhase.__executeServer(opts));
var runPhase = createServerFn({ method: "POST" }).validator((input) => {
	const data = input ?? {};
	return {
		phase: clip(data.phase, 40),
		objective: clip(data.objective, 700),
		transcript: clip(data.transcript, 3500),
		residual: clip(data.residual, 500)
	};
}).handler(runPhase_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "Die Runtime ist in dieser Umgebung nicht verfügbar."
	};
	const res = await fetch("https://api.x.ai/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model: "grok-4.5",
			temperature: .4,
			max_tokens: 700,
			messages: [{
				role: "system",
				content: "Du bist die IRRP-Runtime eines Forschungsinstruments. Antworte ausschließlich mit einem JSON-Objekt ohne Markdown. Schlüssel: insight (2-4 Sätze, Deutsch), residual (eine offene Unsicherheit), confidence (high|medium|low), nextStep (ein konkreter nächster Schritt), toolNote (leer oder eine Beobachtung zu Werkzeugfehlern). Keine erfundenen Zitate oder Paper. Bleib bei Methode, nicht bei Spekulation über Personen."
			}, {
				role: "user",
				content: `Phase: ${data.phase}\nZiel: ${data.objective}\nRestunsicherheit: ${data.residual}\nTranscript:\n${data.transcript}`
			}]
		})
	});
	if (!res.ok) return {
		ok: false,
		error: `Runtime-Fehler ${res.status}`
	};
	const raw = (await res.json()).choices?.[0]?.message?.content ?? "";
	const start = raw.indexOf("{");
	const end = raw.lastIndexOf("}");
	if (start < 0 || end <= start) return {
		ok: true,
		result: {
			...EMPTY,
			insight: clip(raw, 900) || "Die Runtime hat keinen strukturierten Text geliefert."
		}
	};
	try {
		const parsed = JSON.parse(raw.slice(start, end + 1));
		return {
			ok: true,
			result: {
				insight: clip(parsed.insight, 900),
				residual: clip(parsed.residual, 400),
				confidence: asConfidence(parsed.confidence),
				nextStep: clip(parsed.nextStep, 300),
				toolNote: clip(parsed.toolNote, 300)
			}
		};
	} catch {
		return {
			ok: true,
			result: {
				...EMPTY,
				insight: clip(raw, 900)
			}
		};
	}
});
export { runPhase_createServerFn_handler };

import { createServerFn } from "@tanstack/react-start";

export type PhaseResult = {
  insight: string;
  residual: string;
  confidence: "high" | "medium" | "low";
  nextStep: string;
  toolNote: string;
};

const EMPTY: PhaseResult = {
  insight: "",
  residual: "",
  confidence: "medium",
  nextStep: "",
  toolNote: "",
};

function clip(value: unknown, max: number): string {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

function asConfidence(value: unknown): PhaseResult["confidence"] {
  return value === "high" || value === "low" ? value : "medium";
}

export const runPhase = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const data = (input ?? {}) as Record<string, unknown>;
    return {
      phase: clip(data.phase, 40),
      objective: clip(data.objective, 700),
      transcript: clip(data.transcript, 3500),
      residual: clip(data.residual, 500),
    };
  })
  .handler(async ({ data }): Promise<{ ok: true; result: PhaseResult } | { ok: false; error: string }> => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false, error: "Die Runtime ist in dieser Umgebung nicht verfügbar." };

    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-4.5",
        temperature: 0.4,
        max_tokens: 700,
        messages: [
          {
            role: "system",
            content:
              "Du bist die IRRP-Runtime eines Forschungsinstruments. Antworte ausschließlich mit einem JSON-Objekt ohne Markdown. Schlüssel: insight (2-4 Sätze, Deutsch), residual (eine offene Unsicherheit), confidence (high|medium|low), nextStep (ein konkreter nächster Schritt), toolNote (leer oder eine Beobachtung zu Werkzeugfehlern). Keine erfundenen Zitate oder Paper. Bleib bei Methode, nicht bei Spekulation über Personen.",
          },
          {
            role: "user",
            content: `Phase: ${data.phase}\nZiel: ${data.objective}\nRestunsicherheit: ${data.residual}\nTranscript:\n${data.transcript}`,
          },
        ],
      }),
    });

    if (!res.ok) return { ok: false, error: `Runtime-Fehler ${res.status}` };

    const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const raw = body.choices?.[0]?.message?.content ?? "";
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start < 0 || end <= start) {
      return {
        ok: true,
        result: { ...EMPTY, insight: clip(raw, 900) || "Die Runtime hat keinen strukturierten Text geliefert." },
      };
    }
    try {
      const parsed = JSON.parse(raw.slice(start, end + 1)) as Record<string, unknown>;
      return {
        ok: true,
        result: {
          insight: clip(parsed.insight, 900),
          residual: clip(parsed.residual, 400),
          confidence: asConfidence(parsed.confidence),
          nextStep: clip(parsed.nextStep, 300),
          toolNote: clip(parsed.toolNote, 300),
        },
      };
    } catch {
      return { ok: true, result: { ...EMPTY, insight: clip(raw, 900) } };
    }
  });

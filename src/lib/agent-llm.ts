export type ChatTurn = { role: "user" | "assistant"; content: string };

export type AgentReply = { text: string; booking?: { nombre: string; motivo: string; diaPreferido: string; telefono: string } };

function llmKey(): string | undefined {
  return process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY;
}

function llmBaseUrl(): string {
  if (process.env.OPENAI_BASE_URL) return process.env.OPENAI_BASE_URL.replace(/\/$/, "");
  if (process.env.GROQ_API_KEY) return "https://api.groq.com/openai/v1";
  if (process.env.GEMINI_API_KEY) return "https://generativelanguage.googleapis.com/v1beta/openai";
  return "https://api.openai.com/v1";
}

function llmModel(): string {
  if (process.env.AGENT_MODEL) return process.env.AGENT_MODEL;
  // 8B instant: típico <1s en Groq; suficiente para captación de citas
  if (process.env.GROQ_API_KEY) return "llama-3.1-8b-instant";
  if (process.env.GEMINI_API_KEY) return "gemini-2.0-flash";
  return "gpt-4o-mini";
}

function parseBookingFromTail(raw: string): { clean: string; booking?: AgentReply["booking"] } {
  const match = raw.match(/\{[\s\S]*"listo_cita"\s*:\s*true[\s\S]*\}\s*$/);
  if (!match) return { clean: raw.trim() };
  try {
    const json = JSON.parse(match[0]) as Record<string, string>;
    const rest = raw.slice(0, match.index).trim();
    return {
      clean: rest || "Listo, registré tu solicitud de cita. Recepción te confirma el horario.",
      booking: {
        nombre: String(json.nombre ?? "").trim(),
        motivo: String(json.motivo ?? "").trim(),
        diaPreferido: String(json.dia_preferido ?? "").trim(),
        telefono: String(json.telefono ?? "").trim(),
      },
    };
  } catch {
    return { clean: raw.trim() };
  }
}

export async function runAgent(
  system: string,
  history: ChatTurn[],
  userText: string,
): Promise<AgentReply> {
  const key = llmKey();
  if (!key) {
    return {
      text:
        "En este momento la asistente no está configurada. Escriba al WhatsApp 939 247 994 o llame en horario de recepción (5-10 pm).",
    };
  }

  const messages = [
    { role: "system" as const, content: system },
    ...history.map((t) => ({ role: t.role, content: t.content })),
    { role: "user" as const, content: userText },
  ];

  const response = await fetch(`${llmBaseUrl()}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: llmModel(),
      temperature: 0.3,
      max_tokens: 220,
      messages,
    }),
  });

  const json = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
    error?: { message?: string };
  };

  if (!response.ok) {
    return { text: json.error?.message ?? "No pude responder ahora. Intente de nuevo o use WhatsApp 939 247 994." };
  }

  const raw = json.choices?.[0]?.message?.content?.trim() ?? "";
  const { clean, booking } = parseBookingFromTail(raw);
  return { text: clean || "¿En qué podemos ayudarle para su cita?", booking };
}
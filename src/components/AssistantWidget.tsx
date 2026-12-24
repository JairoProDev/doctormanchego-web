"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { site } from "@/data/site";
import { whatsappUrl } from "@/lib/whatsapp";

type Turn = { role: "user" | "assistant"; content: string };

function sessionKey(): string {
  if (typeof window === "undefined") return "web";
  const k = "dm-agent-session";
  let id = window.sessionStorage.getItem(k);
  if (!id) {
    id = crypto.randomUUID();
    window.sessionStorage.setItem(k, id);
  }
  return id;
}

export function AssistantWidget() {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([
    {
      role: "assistant",
      content:
        "Hola, soy la asistente del consultorio del Dr. Manchego. ¿En qué podemos ayudarle? Puedo orientarle para agendar cita (sin dar diagnósticos).",
    },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, open]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    const next = [...turns, { role: "user" as const, content: text }];
    setTurns(next);
    setBusy(true);
    try {
      const history = next.slice(0, -1).filter((t) => t.role === "user" || t.role === "assistant");
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history, sessionId: sessionKey() }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      const reply = data.reply ?? data.error ?? "No pude responder. Use WhatsApp " + site.phoneDisplay;
      setTurns((t) => [...t, { role: "assistant", content: reply }]);
    } finally {
      setBusy(false);
    }
  }, [busy, input, turns]);

  return (
    <>
      <button
        type="button"
        className="dm-agent-fab"
        aria-expanded={open}
        aria-controls={titleId}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Cerrar chat" : "Asistente · Agendar cita"}
      </button>

      {open ? (
        <div className="dm-agent-panel" role="dialog" aria-labelledby={titleId}>
          <header className="dm-agent-head">
            <h2 id={titleId}>Asistente del consultorio</h2>
            <p className="dm-agent-meta">Horario recepción: {site.receptionHours}</p>
          </header>
          <div className="dm-agent-thread">
            {turns.map((t, i) => (
              <p key={i} className={t.role === "user" ? "dm-agent-user" : "dm-agent-bot"}>
                {t.content}
              </p>
            ))}
            <div ref={bottomRef} />
          </div>
          <form
            className="dm-agent-form"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escriba su consulta…"
              maxLength={500}
              disabled={busy}
              aria-label="Mensaje"
            />
            <button type="submit" disabled={busy || !input.trim()}>
              Enviar
            </button>
          </form>
          <a className="dm-agent-wa" href={whatsappUrl("Hola, escribo desde el chat de la web. Quisiera agendar cita.")}>
            Preferir WhatsApp {site.phoneDisplay}
          </a>
        </div>
      ) : null}
    </>
  );
}
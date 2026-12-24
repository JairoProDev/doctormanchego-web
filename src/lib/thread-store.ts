import type { ChatTurn } from "./agent-llm";

const MAX_TURNS = 12;

/** Memoria por chat (Vercel: persistirá si el runtime reutiliza; WA vuelve a leer blob si existe). */
const memory = new Map<string, ChatTurn[]>();

export function loadThread(threadId: string): ChatTurn[] {
  return memory.get(threadId) ?? [];
}

export function appendThread(threadId: string, user: string, assistant: string): ChatTurn[] {
  const prev = loadThread(threadId);
  const next: ChatTurn[] = [
    ...prev,
    { role: "user" as const, content: user },
    { role: "assistant" as const, content: assistant },
  ].slice(
    -MAX_TURNS * 2,
  );
  memory.set(threadId, next);
  return next;
}
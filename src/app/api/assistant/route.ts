import { z } from "zod";
import { runAgent, type ChatTurn } from "@/lib/agent-llm";
import { agentSystemPrompt } from "@/lib/agent-prompt";
import { notifyBooking } from "@/lib/agent-notify";

const bodySchema = z.object({
  message: z.string().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4000),
      }),
    )
    .max(24)
    .optional(),
  sessionId: z.string().max(120).optional(),
});

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return Response.json({ error: "JSON inválido" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "Mensaje inválido" }, { status: 400 });
  }

  const history: ChatTurn[] = parsed.data.history ?? [];
  const reply = await runAgent(agentSystemPrompt(), history, parsed.data.message);

  if (reply.booking && reply.booking.nombre) {
    await notifyBooking({
      channel: "web",
      nombre: reply.booking.nombre,
      motivo: reply.booking.motivo,
      diaPreferido: reply.booking.diaPreferido,
      telefono: reply.booking.telefono || "web",
    });
  }

  return Response.json({
    reply: reply.text,
    booking: reply.booking ?? null,
    sessionId: parsed.data.sessionId ?? null,
  });
}
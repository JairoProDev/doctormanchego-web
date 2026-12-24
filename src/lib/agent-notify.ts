import { Resend } from "resend";
import { site } from "@/data/site";

export async function notifyBooking(params: {
  channel: "web" | "whatsapp";
  nombre: string;
  motivo: string;
  diaPreferido: string;
  telefono: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const to = process.env.AGENT_NOTIFY_TO ?? site.emailConsultorio;
  const from = process.env.RESEND_FROM ?? "onboarding@resend.dev";
  const resend = new Resend(apiKey);

  await resend.emails.send({
    from,
    to: [to],
    subject: `[Cita IA] ${params.nombre} — ${params.motivo.slice(0, 40)}`,
    text: [
      `Canal: ${params.channel}`,
      `Nombre: ${params.nombre}`,
      `Teléfono: ${params.telefono}`,
      `Motivo: ${params.motivo}`,
      `Día/hora preferido: ${params.diaPreferido}`,
      "",
      "Coordinar cita en recepción (17:00-22:00).",
    ].join("\n"),
  });
}
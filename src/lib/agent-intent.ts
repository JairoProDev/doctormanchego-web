export type MotivoCita =
  | "ecografía"
  | "manejo del dolor"
  | "consulta familiar"
  | "procedimiento"
  | "otro";

const MOTIVO_PATTERNS: { motivo: MotivoCita; re: RegExp }[] = [
  { motivo: "ecografía", re: /\becograf/i },
  { motivo: "manejo del dolor", re: /\bdolor\b|\banalges/i },
  {
    motivo: "consulta familiar",
    re: /\bfamiliar\b|\bmedicina\s+familiar\b|\bconsulta\s+(general|medica|médica)\b/i,
  },
  { motivo: "procedimiento", re: /\bprocedimiento/i },
];

export function normalizeWaText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

export function extractMotivo(text: string): MotivoCita | null {
  const raw = text.trim();
  if (!raw) return null;
  for (const { motivo, re } of MOTIVO_PATTERNS) {
    if (re.test(raw)) return motivo;
  }
  // Botones / respuestas cortas
  const n = normalizeWaText(raw);
  if (n === "ecografia" || n.includes("ecograf")) return "ecografía";
  if (n.includes("dolor")) return "manejo del dolor";
  if (n.includes("familiar") || n === "consulta") return "consulta familiar";
  if (n.includes("procedimiento")) return "procedimiento";
  if (n === "otro" || n.includes("otra cosa")) return "otro";
  return null;
}

export function wantsAppointment(text: string): boolean {
  const n = normalizeWaText(text);
  return (
    /\b(cita|agendar|agenda|turno|reservar)\b/.test(n) ||
    /\bquiero\s+(una\s+)?cita\b/.test(n) ||
    Boolean(extractMotivo(text))
  );
}

export function isGreetingOnly(text: string): boolean {
  return /^(hola|buenas|buen\s*dia|buenas\s*tardes|buenas\s*noches|hey|hi)[!?.\s]*$/i.test(
    text.trim(),
  );
}

export function resolveSlotLabel(buttonIdOrText: string): string | null {
  const id = buttonIdOrText.trim().toLowerCase();
  const map: Record<string, string> = {
    slot_today: "hoy tarde (17:00–22:00)",
    slot_tomorrow: "mañana (17:00–22:00)",
    slot_week: "esta semana (lun–vie 17:00–22:00)",
    "hoy tarde": "hoy tarde (17:00–22:00)",
    mañana: "mañana (17:00–22:00)",
    manana: "mañana (17:00–22:00)",
    "esta semana": "esta semana (lun–vie 17:00–22:00)",
  };
  if (map[id]) return map[id];
  if (/hoy/.test(id)) return "hoy tarde (17:00–22:00)";
  if (/manana|mañana/.test(id)) return "mañana (17:00–22:00)";
  if (/semana/.test(id)) return "esta semana (lun–vie 17:00–22:00)";
  // Texto libre con día/hora
  if (/\b(lunes|martes|miercoles|miércoles|jueves|viernes|sabado|sábado|domingo|\d{1,2}:\d{2}|\d{1,2}\s*(am|pm|h))\b/i.test(buttonIdOrText)) {
    return buttonIdOrText.trim();
  }
  return null;
}

export function resolveMotivoFromButton(buttonId: string): MotivoCita | null {
  const id = buttonId.trim().toLowerCase();
  const map: Record<string, MotivoCita> = {
    motivo_eco: "ecografía",
    motivo_dolor: "manejo del dolor",
    motivo_familiar: "consulta familiar",
    ecografía: "ecografía",
    ecografia: "ecografía",
    dolor: "manejo del dolor",
    familiar: "consulta familiar",
  };
  return map[id] ?? extractMotivo(buttonId);
}

/** Puente rápido WA sin Meta Cloud: https://green-api.com */

export type GreenReplyButton = { buttonId: string; buttonText: string };

function greenCreds(): { id: string; token: string; apiUrl: string } | null {
  const id = (process.env.GREEN_API_INSTANCE_ID ?? "").trim();
  const token = (process.env.GREEN_API_TOKEN ?? "").trim();
  if (!id || !token) return null;
  const fromEnv = (process.env.GREEN_API_URL ?? "").trim().replace(/\/$/, "");
  const prefix = id.slice(0, 4);
  const apiUrl = fromEnv || `https://${prefix}.api.green-api.com`;
  return { id, token, apiUrl };
}

export function greenApiReady(): boolean {
  return greenCreds() !== null;
}

export async function sendGreenApiTyping(
  chatId: string,
  typingTimeMs = 3000,
): Promise<void> {
  const creds = greenCreds();
  if (!creds) return;
  const url = `${creds.apiUrl}/waInstance${creds.id}/sendTyping/${creds.token}`;
  const typingTime = Math.min(20000, Math.max(1000, typingTimeMs));
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatId, typingTime }),
    });
  } catch {
    /* ignore */
  }
}

export async function sendGreenApiText(
  chatId: string,
  message: string,
): Promise<{ ok: boolean; error?: string }> {
  const creds = greenCreds();
  if (!creds) return { ok: false, error: "GREEN_API no configurado" };

  const url = `${creds.apiUrl}/waInstance${creds.id}/sendMessage/${creds.token}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chatId, message, typingTime: 1000 }),
  });
  if (!res.ok) {
    const err = await res.text();
    return { ok: false, error: err.slice(0, 200) };
  }
  return { ok: true };
}

/** Hasta 3 botones de respuesta (tap). Fallback a texto numerado si falla. */
export async function sendGreenApiButtons(
  chatId: string,
  body: string,
  buttons: GreenReplyButton[],
  footer = "Toca una opción",
): Promise<{ ok: boolean; error?: string; usedButtons: boolean }> {
  const creds = greenCreds();
  if (!creds) return { ok: false, error: "GREEN_API no configurado", usedButtons: false };

  const trimmed = buttons.slice(0, 3).map((b) => ({
    buttonId: b.buttonId.slice(0, 256),
    buttonText: b.buttonText.slice(0, 25),
  }));

  const url = `${creds.apiUrl}/waInstance${creds.id}/sendInteractiveButtonsReply/${creds.token}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chatId,
      body,
      footer,
      buttons: trimmed,
    }),
  });

  if (res.ok) return { ok: true, usedButtons: true };

  const err = await res.text();
  console.warn("[green-api] buttons failed, fallback text", err.slice(0, 160));
  const numbered = [
    body,
    "",
    ...trimmed.map((b, i) => `${i + 1}) ${b.buttonText}`),
    "",
    "Responde con el número o el texto.",
  ].join("\n");
  const fallback = await sendGreenApiText(chatId, numbered);
  return { ok: fallback.ok, error: fallback.error ?? err.slice(0, 200), usedButtons: false };
}

export type GreenIncomingParsed = {
  chatId: string;
  text: string;
  name: string;
  idMessage?: string;
  buttonId?: string;
  buttonText?: string;
};

type GreenIncomingBody = {
  typeWebhook?: string;
  idMessage?: string;
  senderData?: { chatId?: string; senderName?: string };
  messageData?: {
    typeMessage?: string;
    textMessageData?: { textMessage?: string };
    extendedTextMessageData?: { text?: string };
    templateButtonReplyMessage?: {
      selectedId?: string;
      selectedDisplayText?: string;
    };
    interactiveButtonsResponse?: {
      selectedButtonId?: string;
      selectedDisplayText?: string;
    };
    buttonsResponseMessage?: {
      selectedButtonId?: string;
      selectedDisplayText?: string;
    };
  };
};

export function parseGreenIncoming(body: unknown): GreenIncomingParsed | null {
  const b = body as GreenIncomingBody;
  if (!b || b.typeWebhook !== "incomingMessageReceived") return null;

  const chatId = b.senderData?.chatId?.trim();
  if (!chatId) return null;
  const name = (b.senderData?.senderName ?? "Paciente").trim();
  const idMessage = b.idMessage?.trim() || undefined;
  const md = b.messageData;

  const buttonId =
    md?.templateButtonReplyMessage?.selectedId?.trim() ||
    md?.interactiveButtonsResponse?.selectedButtonId?.trim() ||
    md?.buttonsResponseMessage?.selectedButtonId?.trim();
  const buttonText =
    md?.templateButtonReplyMessage?.selectedDisplayText?.trim() ||
    md?.interactiveButtonsResponse?.selectedDisplayText?.trim() ||
    md?.buttonsResponseMessage?.selectedDisplayText?.trim();

  if (buttonId || buttonText) {
    return {
      chatId,
      text: buttonText || buttonId || "",
      name,
      idMessage,
      buttonId: buttonId || undefined,
      buttonText: buttonText || undefined,
    };
  }

  const text =
    md?.textMessageData?.textMessage?.trim() ||
    md?.extendedTextMessageData?.text?.trim();
  if (!text) return null;

  return { chatId, text, name, idMessage };
}

import { createHmac, timingSafeEqual } from "crypto";

export const dynamic = "force-dynamic";

/** Meta webhook verification handshake. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  if (mode === "subscribe" && token && token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) return new Response(challenge ?? "", { status: 200 });
  return new Response("Forbidden", { status: 403 });
}

/**
 * Delivery/read receipts and inbound messages.
 * Integration point: map `statuses[].id` back to appointment events, or route replies to the reception inbox.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (appSecret) {
    const sig = req.headers.get("x-hub-signature-256")?.replace("sha256=", "") ?? "";
    const expected = createHmac("sha256", appSecret).update(raw).digest("hex");
    if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return new Response("Invalid signature", { status: 401 });
  }
  try {
    const body = JSON.parse(raw);
    const statuses = body?.entry?.[0]?.changes?.[0]?.value?.statuses ?? [];
    for (const s of statuses) console.info("[whatsapp:status]", s.id, s.status);
  } catch { /* ignore malformed payloads */ }
  return new Response("OK");
}

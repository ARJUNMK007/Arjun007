import { requireAdmin } from "@/lib/auth-server";
import { getRepo } from "@/lib/repository";
import { adminNumber, sendTemplate } from "@/lib/whatsapp";

export async function POST() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const wa = await (await getRepo()).getWhatsApp();
  const res = await sendTemplate(wa, "admin_new_request", adminNumber(wa), {
    reference: "ISPC-TEST-0000", patient_name: "Test", department: "Test", date: "Today", time: "00:00",
  });
  return res.ok ? Response.json({ ok: true, id: res.id }) : Response.json({ error: res.error, skipped: res.skipped ?? false }, { status: res.skipped ? 412 : 502 });
}

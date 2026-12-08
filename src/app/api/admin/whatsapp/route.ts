import { z } from "zod";
import { requireAdmin } from "@/lib/auth-server";
import { getRepo } from "@/lib/repository";
import { maskedConfig } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

const tpl = z.object({ name: z.string().regex(/^[a-z0-9_]{1,512}$/, "Template names use lowercase letters, numbers and underscores."), language: z.enum(["en", "ar"]), body: z.string().max(1024) });
const schema = z.object({
  businessNumber: z.string().regex(/^\d{8,15}$/, "Use the international number without + or spaces."),
  notify: z.object({ adminOnNewRequest: z.boolean(), patientOnReceived: z.boolean(), patientOnApproved: z.boolean(), patientOnChange: z.boolean(), reminder24h: z.boolean() }),
  templates: z.record(z.string(), tpl),
});

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return Response.json({ settings: await (await getRepo()).getWhatsApp(), connection: maskedConfig() });
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid settings." }, { status: 422 });
  const repo = await getRepo();
  const current = await repo.getWhatsApp();
  const next = { ...current, ...parsed.data, templates: { ...current.templates, ...parsed.data.templates } } as typeof current;
  await repo.saveWhatsApp(next);
  return Response.json({ settings: next });
}

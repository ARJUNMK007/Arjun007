import { requireAdmin } from "@/lib/auth-server";
import { getRepo } from "@/lib/repository";
import { settingsSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return Response.json({ settings: await (await getRepo()).getSettings() });
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = settingsSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid settings." }, { status: 422 });
  for (const d of parsed.data.week) if (d.open && d.from >= d.to) return Response.json({ error: "Closing time must be after opening time." }, { status: 422 });
  await (await getRepo()).saveSettings(parsed.data);
  return Response.json({ settings: parsed.data });
}

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-server";
import { getRepo } from "@/lib/repository";

const schema = z.object({
  heroHeading: z.string().trim().min(3).max(80),
  heroText: z.string().trim().min(10).max(240),
  heroHeadingAr: z.string().trim().min(3).max(80),
  heroTextAr: z.string().trim().min(10).max(240),
  hiddenSections: z.array(z.string()).max(20),
  packagePrices: z.record(z.string(), z.number().positive().max(100000).nullable()),
});

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return Response.json({ content: await (await getRepo()).getContent() });
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message }, { status: 422 });
  await (await getRepo()).saveContent(parsed.data);
  revalidatePath("/", "layout");
  return Response.json({ content: parsed.data });
}

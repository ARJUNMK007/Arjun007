import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-server";
import { getDepartment } from "@/lib/clinic";
import { getRepo } from "@/lib/repository";

const schema = z.object({
  published: z.boolean().optional(),
  tagline: z.string().trim().min(5).max(200).optional(),
  intro: z.string().trim().min(10).max(2000).optional(),
  image: z.string().url().optional(),
});

export async function PUT(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const slug = (await params).slug;
  if (!getDepartment(slug)) return Response.json({ error: "Department not found." }, { status: 404 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message }, { status: 422 });
  await (await getRepo()).saveDepartmentOverride(slug, parsed.data);
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}

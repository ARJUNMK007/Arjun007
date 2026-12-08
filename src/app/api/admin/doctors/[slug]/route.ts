import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-server";
import { getDoctor } from "@/lib/clinic";
import { getRepo } from "@/lib/repository";

const schema = z.object({
  published: z.boolean().optional(),
  bio: z.string().trim().max(2000).nullable().optional(),
  qualifications: z.array(z.string().trim().min(1).max(200)).max(20).optional(),
  role: z.string().trim().min(2).max(120).optional(),
  image: z.string().url().optional(),
});

export async function PUT(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const slug = (await params).slug;
  if (!getDoctor(slug)) return Response.json({ error: "Doctor not found." }, { status: 404 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message }, { status: 422 });
  await (await getRepo()).saveDoctorOverride(slug, parsed.data);
  revalidatePath("/doctors"); revalidatePath(`/doctors/${slug}`); revalidatePath("/");
  return Response.json({ ok: true });
}

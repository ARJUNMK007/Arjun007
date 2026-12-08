import { createHash } from "crypto";
import { requireAdmin } from "@/lib/auth-server";

/**
 * Returns a signature so the admin browser can upload an image straight to Cloudinary.
 * The API secret never leaves the server.
 */
export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !key || !secret) return Response.json({ error: "Cloudinary is not configured." }, { status: 412 });
  const { folder = "ispc" } = (await req.json().catch(() => ({}))) as { folder?: string };
  const safeFolder = `ispc/${String(folder).replace(/[^a-z0-9/_-]/gi, "").slice(0, 40)}`;
  const timestamp = Math.floor(Date.now() / 1000);
  const toSign = `folder=${safeFolder}&timestamp=${timestamp}`;
  const signature = createHash("sha1").update(toSign + secret).digest("hex");
  return Response.json({ cloudName: cloud, apiKey: key, timestamp, folder: safeFolder, signature });
}

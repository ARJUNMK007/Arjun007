import type { Metadata } from "next";
import { getRepo } from "@/lib/repository";
import { ContentManager } from "@/components/admin/ContentManager";

export const metadata: Metadata = { title: "Website content" };

export default async function AdminContentPage() {
  return <ContentManager initial={await (await getRepo()).getContent()} />;
}

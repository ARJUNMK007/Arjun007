import type { Metadata } from "next";
import { getRepo } from "@/lib/repository";
import { maskedConfig } from "@/lib/whatsapp";
import { WhatsAppManager } from "@/components/admin/WhatsAppManager";

export const metadata: Metadata = { title: "WhatsApp settings" };

export default async function WhatsAppPage() {
  return <WhatsAppManager initial={await (await getRepo()).getWhatsApp()} connection={maskedConfig()} />;
}

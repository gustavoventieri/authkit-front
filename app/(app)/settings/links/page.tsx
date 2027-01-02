import type { Metadata } from "next";
import { LinksAdmin } from "@/components/admin/links-admin";

export const metadata: Metadata = { title: "Links · Settings" };

// Depende do usuário carregado no navegador, como toda a área logada
export const instant = false;

export default function LinksSettingsPage() {
  return <LinksAdmin />;
}

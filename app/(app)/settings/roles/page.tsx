import type { Metadata } from "next";
import { RolesAdmin } from "@/components/admin/roles-admin";

export const metadata: Metadata = { title: "Roles · Settings" };

// Depende do usuário carregado no navegador, como toda a área logada
export const instant = false;

export default function RolesSettingsPage() {
  return <RolesAdmin />;
}

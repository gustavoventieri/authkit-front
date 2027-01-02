import type { Metadata } from "next";
import { PermissionsAdmin } from "@/components/admin/permissions-admin";

export const metadata: Metadata = { title: "Permissions · Settings" };

// Depende do usuário carregado no navegador, como toda a área logada
export const instant = false;

export default function PermissionsSettingsPage() {
  return <PermissionsAdmin />;
}

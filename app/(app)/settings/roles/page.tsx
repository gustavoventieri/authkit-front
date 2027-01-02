import type { Metadata } from "next";
import { SectionPlaceholder } from "@/components/settings/section-placeholder";
import { routes } from "@/config/app";

export const metadata: Metadata = { title: "Roles · Settings" };

// Depende do usuário carregado no navegador, como toda a área logada
export const instant = false;

export default function RolesSettingsPage() {
  return <SectionPlaceholder href={routes.settingsRoles} />;
}

import type { Metadata } from "next";
import { SectionPlaceholder } from "@/components/settings/section-placeholder";
import { routes } from "@/config/app";

export const metadata: Metadata = { title: "Permissions · Settings" };

// Depende do usuário carregado no navegador, como toda a área logada
export const instant = false;

export default function PermissionsSettingsPage() {
  return <SectionPlaceholder href={routes.settingsPermissions} />;
}

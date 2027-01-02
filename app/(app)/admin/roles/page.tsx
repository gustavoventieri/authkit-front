import type { Metadata } from "next";
import { AdminSectionPlaceholder } from "@/components/admin/admin-section-placeholder";
import { routes } from "@/config/app";

export const metadata: Metadata = { title: "Roles · Administration" };

// Depende do usuário carregado no navegador, como toda a área logada
export const instant = false;

export default function AdminRolesPage() {
  return <AdminSectionPlaceholder href={routes.adminRoles} />;
}

import type { Metadata } from "next";
import { UsersAdmin } from "@/components/admin/users-admin";

export const metadata: Metadata = { title: "Users · Settings" };

// Depende do usuário carregado no navegador, como toda a área logada
export const instant = false;

export default function UsersSettingsPage() {
  return <UsersAdmin />;
}

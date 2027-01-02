import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/account/change-password-form";

export const metadata: Metadata = { title: "Password · Settings" };

// Depende do usuário carregado no navegador, como toda a área logada
export const instant = false;

export default function PasswordSettingsPage() {
  return <ChangePasswordForm />;
}

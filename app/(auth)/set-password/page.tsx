import type { Metadata } from "next";
import { SetPasswordFlow } from "@/components/auth/set-password-flow";

export const metadata: Metadata = { title: "Choose your password" };

// Depende do usuário carregado no navegador
export const instant = false;

export default function SetPasswordPage() {
  return <SetPasswordFlow />;
}

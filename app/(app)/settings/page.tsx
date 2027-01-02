import { redirect } from "next/navigation";
import { routes } from "@/config/app";

// Só redireciona: não há tela para validar a navegação instantânea
export const instant = false;

/** /settings abre direto a primeira seção, que todo usuário tem. */
export default function SettingsPage() {
  redirect(routes.settingsSessions);
}

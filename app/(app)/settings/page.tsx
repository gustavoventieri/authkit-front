import { redirect } from "next/navigation";
import { routes } from "@/config/app";

/** /settings abre direto a primeira seção, que todo usuário tem. */
export default function SettingsPage() {
  redirect(routes.settingsSessions);
}

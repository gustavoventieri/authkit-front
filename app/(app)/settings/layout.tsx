import { SettingsShell } from "@/components/settings/settings-shell";

// /settings só redireciona para a primeira seção, então este layout nunca renderiza nessa rota e o Next
// não consegue validá-lo; as seções já ficam fora da validação (dependem do usuário carregado no navegador)
export const instant = false;

export default function SettingsLayout({ children }: LayoutProps<"/settings">) {
  return <SettingsShell>{children}</SettingsShell>;
}

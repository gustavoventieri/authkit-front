import type { Metadata } from "next";
import { PlatformHub } from "@/components/hub/platform-hub";

export const metadata: Metadata = { title: "Home" };

// A área logada depende do usuário carregado no navegador (AuthProvider): a navegação até aqui não é
// instantânea por natureza, então a validação de "instant navigation" do Next fica desligada neste segmento
export const instant = false;

export default function HomePage() {
  return <PlatformHub />;
}

import type { Metadata } from "next";
import { SessionsList } from "@/components/account/sessions-list";

export const metadata: Metadata = { title: "Sessions · Settings" };

// Depende do usuário carregado no navegador, como toda a área logada
export const instant = false;

export default function SessionsPage() {
  return <SessionsList />;
}

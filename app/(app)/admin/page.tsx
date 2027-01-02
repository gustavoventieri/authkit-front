import { redirect } from "next/navigation";
import { routes } from "@/config/app";

/** /admin abre direto a primeira seção. */
export default function AdminPage() {
  redirect(routes.adminUsers);
}

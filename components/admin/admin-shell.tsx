"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { adminSections } from "@/components/admin/admin-sections";
import { routes } from "@/config/app";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/providers/auth-provider";

/**
 * Casca da administração: menu das seções ao lado (em cima, no celular) e o conteúdo da seção.
 * Esconder a área de quem não é ADMIN é só conveniência: a API recusa cada chamada de admin.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const { isAdmin } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAdmin) router.replace(routes.home);
  }, [isAdmin, router]);

  if (!isAdmin) return null;

  return (
    <div className="flex flex-col gap-8 md:grid md:grid-cols-[13rem_1fr] md:gap-12">
      <aside className="flex flex-col gap-4">
        <h1 className="text-lg font-semibold tracking-tight">Administration</h1>
        <nav aria-label="Administration" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <ul className="flex gap-1 md:flex-col">
            {adminSections.map(({ href, title, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors",
                      "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                      active ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                    )}
                  >
                    <Icon aria-hidden="true" className={cn("size-4", active && "text-link")} />
                    {title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { adminSectionHrefs, settingsGroups } from "@/components/settings/settings-sections";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/config/app";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/providers/auth-provider";

const isUnder = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/**
 * Casca das configurações: menu em grupos ao lado (em cima, no celular) e a seção aberta.
 * O grupo Administration só aparece para ADMIN; esconder é só conveniência, quem barra é a API.
 */
export function SettingsShell({ children }: { children: ReactNode }) {
  const { isAdmin } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();
  const blocked = !isAdmin && adminSectionHrefs.some((href) => isUnder(pathname, href));

  useEffect(() => {
    if (blocked) router.replace(routes.settingsSessions);
  }, [blocked, router]);

  if (blocked) return null;

  const groups = settingsGroups.filter((group) => isAdmin || !group.adminOnly);

  return (
    <div className="flex flex-col gap-8 md:grid md:grid-cols-[13rem_1fr] md:gap-12">
      <aside className="flex flex-col gap-5">
        <div className="flex flex-col items-start gap-2">
          <Link
            href={routes.home}
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-ml-2 text-link hover:text-link")}
          >
            <ArrowLeft aria-hidden="true" />
            Back to platforms
          </Link>
          <h1 className="text-lg font-semibold tracking-tight">Settings</h1>
        </div>
        <nav aria-label="Settings" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <div className="flex gap-6 md:flex-col">
            {groups.map((group) => (
              <div key={group.title} className="flex flex-col gap-1.5">
                <h2 className="hidden px-3 text-xs font-medium tracking-wide text-muted-foreground uppercase md:block">
                  {group.title}
                </h2>
                <ul className="flex gap-1 md:flex-col">
                  {group.sections.map(({ href, title, icon: Icon }) => {
                    const active = isUnder(pathname, href);
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors",
                            "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                            active
                              ? "bg-muted font-medium text-foreground"
                              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                          )}
                        >
                          <Icon aria-hidden="true" className={cn("size-4", active && "text-link")} />
                          {title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

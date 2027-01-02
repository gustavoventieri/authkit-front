"use client";

import { ArrowLeft, Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { adminSectionHrefs, settingsGroups } from "@/components/settings/settings-sections";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/config/app";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/providers/auth-provider";

const isUnder = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/**
 * Casca das configurações: menu em grupos ao lado (no celular, um seletor com a seção atual) e a seção aberta.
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
    <div className="flex flex-col gap-6 md:grid md:grid-cols-[13rem_1fr] md:gap-10">
      <aside className="flex flex-col gap-3 md:gap-5">
        {/* Voltar só com o ícone: ao lado do título (desktop) ou do seletor de seção (celular) */}
        <div className="flex items-center gap-2 md:gap-1">
          <Link
            href={routes.home}
            aria-label="Back to platforms"
            title="Back to platforms"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              "size-11 shrink-0 text-link hover:text-link md:-ml-2 md:size-8",
            )}
          >
            <ArrowLeft aria-hidden="true" />
          </Link>
          <h1 className="sr-only text-lg font-semibold tracking-tight md:not-sr-only">Settings</h1>
          <MobileSectionPicker groups={groups} pathname={pathname} />
        </div>
        <nav aria-label="Settings" className="hidden md:block">
          <div className="flex flex-col gap-6">
            {groups.map((group) => (
              <div key={group.title} className="flex flex-col gap-1.5">
                <h2 className="px-3 text-xs font-semibold tracking-wider text-foreground/60 uppercase">{group.title}</h2>
                <ul className="flex flex-col gap-1">
                  {group.sections.map(({ href, title, icon: Icon }) => {
                    const active = isUnder(pathname, href);
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors",
                            // Barrinha vermelha na lateral do item aberto: o vermelho do menu só diz "você está aqui"
                            "before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-link before:opacity-0 before:transition-opacity aria-[current=page]:before:opacity-100",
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

/** Celular: botão com a seção atual que abre a lista agrupada, no lugar de uma fileira com rolagem lateral. */
function MobileSectionPicker({ groups, pathname }: { groups: typeof settingsGroups; pathname: string }) {
  const sections = groups.flatMap((group) => group.sections);
  const current = sections.find(({ href }) => isUnder(pathname, href)) ?? sections[0];
  const CurrentIcon = current.icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Settings section: ${current.title}`}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "h-11 min-w-0 flex-1 justify-between px-3 data-popup-open:bg-muted md:hidden",
        )}
      >
        <span className="flex items-center gap-2.5">
          <CurrentIcon aria-hidden="true" className="size-4 text-link" />
          {current.title}
        </span>
        <ChevronDown aria-hidden="true" className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent sideOffset={6} className="w-(--anchor-width)">
        {groups.map((group, index) => (
          <DropdownMenuGroup key={group.title}>
            {index > 0 && <DropdownMenuSeparator />}
            <DropdownMenuLabel className="px-2 pt-2 text-xs font-semibold tracking-wider text-foreground/60 uppercase">{group.title}</DropdownMenuLabel>
            {group.sections.map(({ href, title, icon: Icon }) => {
              const active = href === current.href;
              return (
                <DropdownMenuItem key={href} render={<Link href={href} />} className="gap-2.5 px-2 py-2">
                  <Icon aria-hidden="true" className={cn(active && "text-link")} />
                  <span className={cn("flex-1", active && "font-medium")}>{title}</span>
                  {active && <Check aria-hidden="true" className="text-link" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuGroup>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

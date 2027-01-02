"use client";

import { LogOut } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SigningOutOverlay } from "@/components/layout/signing-out-overlay";
import { Spinner } from "@/components/ui/spinner";
import { useLogout } from "@/hooks/auth/use-logout";
import { initials } from "@/lib/links";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/providers/auth-provider";

/** Avatar com as iniciais; abre um menu com a conta e o Sign out (e, no futuro, sessões e perfil). */
export function UserMenu() {
  const { user } = useCurrentUser();
  const logout = useLogout();

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Account menu"
          title={user.name}
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon" }),
            "rounded-full data-popup-open:bg-muted",
          )}
        >
          <Avatar>
            <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
              {initials(user.name)}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="w-64">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="flex flex-col gap-0.5 px-2 py-2">
              <span className="truncate text-sm font-medium text-foreground">
                {user.name}
              </span>
              <span className="truncate text-xs font-normal text-muted-foreground">
                {user.email}
              </span>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={logout.isPending}
            onClick={() => logout.mutate()}
            className="gap-2 px-2 py-1.5"
          >
            {logout.isPending ? (
              <Spinner aria-hidden="true" />
            ) : (
              <LogOut aria-hidden="true" />
            )}
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {/* Continua na tela depois do sucesso, até a página de login carregar */}
      {(logout.isPending || logout.isSuccess) && <SigningOutOverlay />}
    </>
  );
}

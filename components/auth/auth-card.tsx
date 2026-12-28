"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthLayoutFocused } from "@/components/layout/auth-layout-context";
import { cn } from "@/lib/utils";

/** Etapas de MFA (layout focado): card mais alto e campos, botões, rótulos e código um pouco maiores. */
const ROOMY = cn(
  "sm:py-12 sm:has-data-[slot=card-footer]:pb-0",
  "[&_[data-slot=field-group]]:gap-5",
  "[&_[data-slot=field-label]]:text-base",
  "[&_[data-slot=input-group]]:h-12 [&_[data-slot=input]]:h-12 [&_[data-slot=input]]:text-base [&_[data-slot=input-group-control]]:text-base",
  "[&_[data-slot=button][data-size=default]]:h-12 [&_[data-slot=button][data-size=default]]:text-base",
  // Caixas do código maiores a partir do tablet; no celular ficam em 48px para caber na largura
  "[&_[data-slot=input-otp-slot]]:size-12 [&_[data-slot=input-otp-slot]]:text-lg",
  "sm:[&_[data-slot=input-otp-group]]:gap-3 sm:[&_[data-slot=input-otp-slot]]:size-14 sm:[&_[data-slot=input-otp-slot]]:text-xl",
);

type AuthCardProps = {
  title: string;
  description?: ReactNode;
  footer?: ReactNode;
  /** Em fluxos de várias etapas, leva o foco ao título da etapa nova (anunciado pelo leitor de tela). */
  focusTitle?: boolean;
  children: ReactNode;
};

export function AuthCard({ title, description, footer, focusTitle = false, children }: AuthCardProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const focused = useAuthLayoutFocused();

  const cardRef = useRef<HTMLDivElement>(null);

  // Os efeitos dos filhos rodam antes: se um campo já pegou o foco (ex.: o código), ele fica com o campo
  useEffect(() => {
    if (focusTitle && !cardRef.current?.contains(document.activeElement)) titleRef.current?.focus();
  }, [focusTitle]);

  return (
    <Card ref={cardRef} className={cn("w-full sm:py-10 sm:[--card-spacing:--spacing(8)] sm:has-data-[slot=card-footer]:pb-0", focused && ROOMY)}>
      <CardHeader>
        <CardTitle>
          <h1 ref={titleRef} tabIndex={-1} className={cn("font-semibold outline-none", focused ? "text-2xl tracking-tight" : "text-xl")}>
            {title}
          </h1>
        </CardTitle>
        {description && <CardDescription className={cn(focused && "text-base")}>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
      {footer && <CardFooter className={cn("justify-center text-sm text-muted-foreground", focused && "text-base")}>{footer}</CardFooter>}
    </Card>
  );
}

"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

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

  useEffect(() => {
    if (focusTitle) titleRef.current?.focus();
  }, [focusTitle]);

  return (
    <Card className="w-full sm:[--card-spacing:--spacing(6)] lg:h-full">
      <CardHeader>
        <CardTitle>
          <h1 ref={titleRef} tabIndex={-1} className="text-xl font-semibold outline-none">
            {title}
          </h1>
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-center">{children}</CardContent>
      {footer && <CardFooter className="justify-center text-sm text-muted-foreground">{footer}</CardFooter>}
    </Card>
  );
}

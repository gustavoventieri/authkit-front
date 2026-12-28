import Link from "next/link";
import { appConfig, routes } from "@/config/app";
import { cn } from "@/lib/utils";

const linkClass = "whitespace-nowrap text-link underline underline-offset-4 hover:decoration-2";

export function AuthFooter({ className }: { className?: string }) {
  return (
    <footer className={cn("text-xs text-muted-foreground", className)}>
      <p>
        {/* No celular os links vão para a linha de baixo */}
        <span className="block sm:inline">
          © {appConfig.copyrightYear} {appConfig.copyrightHolder}. All rights reserved.
        </span>
        <span aria-hidden="true" className="hidden sm:inline">
          {" "}
          ·{" "}
        </span>
        <Link href={routes.terms} className={linkClass}>
          Terms of use
        </Link>
        <span aria-hidden="true"> · </span>
        <Link href={routes.privacy} className={linkClass}>
          Privacy policy
        </Link>
      </p>
    </footer>
  );
}

import Link from "next/link";
import { appConfig, routes } from "@/config/app";
import { cn } from "@/lib/utils";

// Mesmo desenho de public/olimpo-logo.svg; inline para seguir a cor do tema (--primary)
const LOGO_PATH =
  "M577 60C577 90.9 551.9 116 521 116C490.1 116 465 90.9 465 60C465 29.1 490.1 4 521 4C551.9 4 577 29.1 577 60ZM112 60C112 90.9 86.9 116 56 116C25.1 116 0 90.9 0 60C0 29.1 25.1 4 56 4C86.9 4 112 29.1 112 60ZM565 60C565 35.7 545.3 16 521 16C496.7 16 477 35.7 477 60C477 84.3 496.7 104 521 104C545.3 104 565 84.3 565 60ZM246.7 116V4L302.6 62.4L358.5 4V116L335.5 97.6V54.1L302.6 90.1L269.7 54.1V97.6ZM369.5 4 454 45.1 392.5 79.1V116L369.5 97.6ZM90 60C90 41.2 74.8 26 56 26C37.2 26 22 41.2 22 60C22 78.8 37.2 94 56 94C74.8 94 90 78.8 90 60ZM123 4 146 22.4V87L201.7 116H123ZM212.7 4 235.7 22.4V116L212.7 97.6ZM511.7 37 521 28.2 530.4 37V95.8C527.4 96.6 524.2 97 521 97C517.8 97 514.7 96.6 511.7 95.8ZM539.4 45.6 557.9 63.2C556.8 75.6 549.6 86.3 539.4 92.1ZM502.7 92.1C492.4 86.3 485.2 75.6 484.2 63.2L502.7 45.6ZM392.5 33.6V58.4L415.5 45.4Z";

/** Só o desenho do logo, na cor do tema. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 4 577 112" className={cn("w-auto fill-primary", className)} aria-hidden="true">
      <path d={LOGO_PATH} />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href={routes.home}
      aria-label={`${appConfig.name} home`}
      className={cn(
        "inline-flex shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
        className,
      )}
    >
      <LogoMark className="h-8" />
    </Link>
  );
}

import { LogoMark } from "@/components/brand/logo";
import { Spinner } from "@/components/ui/spinner";
import { appConfig } from "@/config/app";

/** Cobre a tela enquanto a sessão é encerrada, até a página de login carregar. */
export function SigningOutOverlay() {
  return (
    <output
      aria-live="assertive"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-background/85 backdrop-blur-md motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
    >
      <LogoMark className="h-10 motion-safe:animate-pulse" />
      <div className="flex items-center gap-2 text-sm text-muted-foreground motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-500">
        <Spinner className="text-link" aria-hidden="true" />
        Signing out of {appConfig.name}…
      </div>
    </output>
  );
}

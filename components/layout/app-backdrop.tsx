import { AuthPatternArcs } from "@/components/layout/auth-pattern-arcs";

/**
 * Padrão do login atrás das telas logadas, bem mais fraco e sumindo em degradê da direita para a esquerda:
 * decora o espaço vazio sem ficar atrás dos textos e campos, que começam na esquerda.
 */
export function AppBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 [mask-image:linear-gradient(to_left,black,transparent_65%)]"
    >
      <AuthPatternArcs className="size-full opacity-15 dark:opacity-20" />
    </div>
  );
}

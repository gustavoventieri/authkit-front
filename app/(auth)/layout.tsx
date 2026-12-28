import { AuthShell } from "@/components/layout/auth-shell";
import { FLOW_STORAGE_KEYS, routes } from "@/config/app";

const flowKeyByRoute = {
  [routes.signIn]: FLOW_STORAGE_KEYS.signIn,
  [routes.signUp]: FLOW_STORAGE_KEYS.signUp,
  [routes.forgotPassword]: FLOW_STORAGE_KEYS.forgotPassword,
};

/**
 * Roda antes da primeira pintura: se a aba tem uma etapa guardada (refresh no meio do fluxo), esconde o
 * card até o React restaurá-la, em vez de mostrar por um instante a primeira tela do HTML estático.
 */
const restoreScript = `try{var k=${JSON.stringify(flowKeyByRoute)}[location.pathname];if(k&&sessionStorage.getItem(k))document.documentElement.setAttribute("data-restoring","")}catch(e){}`;

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {/* oxlint-disable-next-line react/no-danger -- script fixo, sem dado do usuário */}
      <script dangerouslySetInnerHTML={{ __html: restoreScript }} />
      <AuthShell>{children}</AuthShell>
    </>
  );
}

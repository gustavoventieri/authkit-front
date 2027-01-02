export const appConfig = {
  name: "Olimpo",
  description: "All your platforms, one place to start.",
  /** Fixo: com cacheComponents, new Date() na renderização estática quebraria o build. */
  copyrightYear: 2026,
  copyrightHolder: "Gustavo Ventieri",
  /** Data da última revisão dos termos de uso e da política de privacidade. */
  legalUpdatedAt: "December 27, 2026",
} as const;

export const routes = {
  home: "/",
  signIn: "/sign-in",
  /** Troca obrigatória da senha temporária, logo depois do MFA. */
  setPassword: "/set-password",
  forgotPassword: "/forgot-password",
  terms: "/terms",
  privacy: "/privacy",
  settings: "/settings",
  settingsSessions: "/settings/sessions",
  settingsPassword: "/settings/password",
  settingsUsers: "/settings/users",
  settingsLinks: "/settings/links",
  settingsRoles: "/settings/roles",
  settingsPermissions: "/settings/permissions",
} as const;

/** Rotas de quem ainda não entrou: com sessão, o usuário é mandado para a home. */
export const guestRoutes: readonly string[] = [routes.signIn, routes.forgotPassword];

/**
 * O navegador chama a API por aqui, no mesmo domínio do front; o proxy.ts repassa no servidor para API_URL
 * (com o bypass secret do Vercel). Assim o secret não vai para o navegador e os cookies são do próprio front.
 */
export const API_PROXY_PATH = "/api";

/** Abertas a todos, com ou sem sessão. */
export const publicRoutes: readonly string[] = [routes.terms, routes.privacy];

/** sessionStorage dos fluxos de várias etapas (sobrevivem ao refresh da aba); o logout limpa todos. */
export const FLOW_STORAGE_KEYS = {
  signIn: "olimpo.flow.sign-in",
  forgotPassword: "olimpo.flow.forgot-password",
} as const;

/** Cookie httpOnly do refresh token, definido pela API. Indica que existe uma sessão. */
export const SESSION_COOKIE = "refresh_token";

export const roles = {
  admin: "ADMIN",
  user: "USER",
} as const;

export type Role = (typeof roles)[keyof typeof roles] | (string & {});

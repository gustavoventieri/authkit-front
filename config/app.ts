export const appConfig = {
  name: "AuthKit",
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
  signUp: "/sign-up",
  forgotPassword: "/forgot-password",
  terms: "/terms",
  privacy: "/privacy",
} as const;

/** Rotas de quem ainda não entrou: com sessão, o usuário é mandado para a home. */
export const guestRoutes: readonly string[] = [routes.signIn, routes.signUp, routes.forgotPassword];

/** Abertas a todos, com ou sem sessão. */
export const publicRoutes: readonly string[] = [routes.terms, routes.privacy];

/** Cookie httpOnly do refresh token, definido pela API. Indica que existe uma sessão. */
export const SESSION_COOKIE = "refresh_token";

export const roles = {
  admin: "ADMIN",
  user: "USER",
} as const;

export type Role = (typeof roles)[keyof typeof roles] | (string & {});

export const appConfig = {
  name: "AuthKit",
  description: "All your platforms, one place to start.",
} as const;

export const routes = {
  home: "/",
  signIn: "/sign-in",
  signUp: "/sign-up",
  forgotPassword: "/forgot-password",
} as const;

/** Rotas de quem ainda não entrou: com sessão, o usuário é mandado para a home. */
export const guestRoutes: readonly string[] = [routes.signIn, routes.signUp, routes.forgotPassword];

/** Cookie httpOnly do refresh token, definido pela API. Indica que existe uma sessão. */
export const SESSION_COOKIE = "refresh_token";

export const roles = {
  admin: "ADMIN",
  user: "USER",
} as const;

export type Role = (typeof roles)[keyof typeof roles] | (string & {});

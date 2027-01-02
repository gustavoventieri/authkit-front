/** Sessão ativa (dispositivo conectado) do usuário (GET /sessions). */
export type Session = {
  sessionId: string;
  device: string;
  ip: string;
  createdAt: string;
  expiresAt: string;
  /** A sessão desta aba/navegador. */
  current: boolean;
};

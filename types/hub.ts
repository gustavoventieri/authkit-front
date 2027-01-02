/** Plataforma que o usuário pode acessar (GET /hub). */
export type HubLink = {
  id: number;
  name: string;
  url: string;
  description: string | null;
  /** Uma palavra para lembrar o que é o app (ex.: Finance); opcional. */
  tag: string | null;
};

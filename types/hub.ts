/** Plataforma que o usuário pode acessar (GET /hub). */
export type HubLink = {
  id: number;
  name: string;
  url: string;
  description: string | null;
};

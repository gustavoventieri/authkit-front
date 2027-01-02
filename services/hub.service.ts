import { apiRequest } from "@/lib/api-client";
import type { HubLink } from "@/types";

export const hubService = {
  /** Links ativos que o usuário pode acessar, em ordem alfabética. */
  links: async () => (await apiRequest<HubLink[]>("/hub", { auth: true })).data,
};

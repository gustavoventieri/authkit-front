import type { Role } from "@/config/app";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  permissions: string[];
  /** Senha temporária (conta criada ou senha redefinida por um admin): precisa ser trocada antes de tudo. */
  mustChangePassword: boolean;
};

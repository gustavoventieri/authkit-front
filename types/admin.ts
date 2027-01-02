/** Página de resultados da API (PageResponseDTO). */
export type Page<T> = {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type MfaStatus = "PENDING" | "ENABLED";

/** Usuário na listagem de administração (GET /admin/users). */
export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  verified: boolean;
  active: boolean;
  mfaStatus: MfaStatus;
  /** Ainda com a senha temporária (criada ou redefinida por um admin). */
  mustChangePassword: boolean;
  createdAt: string;
};

/** Conta criada pelo admin: a senha temporária só vem nesta resposta. */
export type CreatedUser = {
  user: AdminUser;
  temporaryPassword: string;
};

export type AdminRole = {
  id: number;
  name: string;
  /** ADMIN e USER: não podem ser renomeados nem excluídos. */
  system: boolean;
};

export type AdminPermission = {
  id: number;
  name: string;
};

/** Link como o admin vê (GET /admin/links): com os papéis e permissões que dão acesso a ele. */
export type AdminLink = {
  id: number;
  name: string;
  url: string;
  description: string | null;
  tag: string | null;
  active: boolean;
  roles: string[];
  permissions: string[];
  createdAt: string;
  updatedAt: string;
};

export type LinkInput = Pick<AdminLink, "name" | "url" | "active" | "roles" | "permissions"> & {
  description: string | null;
  tag: string | null;
};

export type MfaResetResult = {
  userId: string;
  mfaStatus: MfaStatus;
  revokedSessions: number;
};

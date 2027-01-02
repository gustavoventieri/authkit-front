import { apiRequest } from "@/lib/api-client";
import type { AdminLink, AdminPermission, AdminRole, AdminUser, CreatedUser, LinkInput, MfaResetResult, Page } from "@/types";

const auth = { auth: true } as const;
const id = (value: string | number) => encodeURIComponent(String(value));

/** Rotas /admin: todas exigem ADMIN (a API recusa quem não é). */
export const adminService = {
  listUsers: async ({ search, page, size }: { search: string; page: number; size: number }) => {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (search) params.set("search", search);
    return (await apiRequest<Page<AdminUser>>(`/admin/users?${params}`, auth)).data;
  },
  createUser: async (input: { name: string; email: string; role: string }) =>
    (await apiRequest<CreatedUser>("/admin/users", { ...auth, method: "POST", body: input })).data,
  resetPassword: async (userId: string) =>
    (await apiRequest<{ temporaryPassword: string }>(`/admin/users/${id(userId)}/password/reset`, { ...auth, method: "POST" })).data
      .temporaryPassword,
  assignRole: (userId: string, role: string) =>
    apiRequest<string>(`/admin/users/${id(userId)}/role`, { ...auth, method: "PUT", body: { role } }),
  resetMfa: async (userId: string, reason: string) =>
    (await apiRequest<MfaResetResult>(`/admin/users/${id(userId)}/mfa/reset`, { ...auth, method: "POST", body: { reason } })).data,

  listUserPermissions: async (userId: string) =>
    (await apiRequest<AdminPermission[]>(`/admin/users/${id(userId)}/permissions`, auth)).data,
  grantPermission: (userId: string, permission: string) =>
    apiRequest<string>(`/admin/users/${id(userId)}/permissions`, { ...auth, method: "POST", body: { permission } }),
  revokePermission: (userId: string, permission: string) =>
    apiRequest<string>(`/admin/users/${id(userId)}/permissions/${id(permission)}`, { ...auth, method: "DELETE" }),

  listRoles: async () => (await apiRequest<AdminRole[]>("/admin/roles", auth)).data,
  createRole: (name: string) => apiRequest<AdminRole>("/admin/roles", { ...auth, method: "POST", body: { name } }),
  renameRole: (roleId: number, name: string) =>
    apiRequest<AdminRole>(`/admin/roles/${id(roleId)}`, { ...auth, method: "PUT", body: { name } }),
  deleteRole: (roleId: number) => apiRequest<string>(`/admin/roles/${id(roleId)}`, { ...auth, method: "DELETE" }),

  listPermissions: async () => (await apiRequest<AdminPermission[]>("/admin/permissions", auth)).data,
  createPermission: (name: string) =>
    apiRequest<AdminPermission>("/admin/permissions", { ...auth, method: "POST", body: { name } }),
  renamePermission: (permissionId: number, name: string) =>
    apiRequest<AdminPermission>(`/admin/permissions/${id(permissionId)}`, { ...auth, method: "PUT", body: { name } }),
  deletePermission: (permissionId: number) =>
    apiRequest<string>(`/admin/permissions/${id(permissionId)}`, { ...auth, method: "DELETE" }),

  listLinks: async () => (await apiRequest<AdminLink[]>("/admin/links", auth)).data,
  createLink: (link: LinkInput) => apiRequest<AdminLink>("/admin/links", { ...auth, method: "POST", body: link }),
  updateLink: (linkId: number, link: LinkInput) =>
    apiRequest<AdminLink>(`/admin/links/${id(linkId)}`, { ...auth, method: "PUT", body: link }),
  deleteLink: (linkId: number) => apiRequest<string>(`/admin/links/${id(linkId)}`, { ...auth, method: "DELETE" }),
};

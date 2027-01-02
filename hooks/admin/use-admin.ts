"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { hubKeys } from "@/hooks/hub/use-hub";
import { adminService } from "@/services/admin.service";
import type { LinkInput } from "@/types";

export const adminKeys = {
  all: ["admin"] as const,
  users: (search: string, page: number) => ["admin", "users", search, page] as const,
  usersAll: ["admin", "users"] as const,
  userPermissions: (userId: string) => ["admin", "user-permissions", userId] as const,
  roles: ["admin", "roles"] as const,
  permissions: ["admin", "permissions"] as const,
  links: ["admin", "links"] as const,
};

export function useAdminUsers(search: string, page: number, size: number) {
  return useQuery({
    queryKey: [...adminKeys.users(search, page), size],
    queryFn: () => adminService.listUsers({ search, page, size }),
    // A lista anterior continua na tela enquanto a próxima página ou busca carrega
    placeholderData: keepPreviousData,
  });
}

export function useUserPermissions(userId: string) {
  return useQuery({ queryKey: adminKeys.userPermissions(userId), queryFn: () => adminService.listUserPermissions(userId) });
}

export const useRoles = () => useQuery({ queryKey: adminKeys.roles, queryFn: adminService.listRoles });
export const usePermissions = () => useQuery({ queryKey: adminKeys.permissions, queryFn: adminService.listPermissions });
export const useAdminLinks = () => useQuery({ queryKey: adminKeys.links, queryFn: adminService.listLinks });

/**
 * Mutações de administração. Depois de cada uma, recarrega tudo de /admin (papéis e permissões aparecem
 * em usuários e links) e o hub, que pode ter mudado para o próprio admin.
 */
function useAdminMutation<TArgs, TResult>(mutationFn: (args: TArgs) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminKeys.all }),
        queryClient.invalidateQueries({ queryKey: hubKeys.links }),
      ]);
    },
  });
}

export const useCreateUser = () =>
  useAdminMutation((input: { name: string; email: string; role: string }) => adminService.createUser(input));
export const useResetPassword = () => useAdminMutation((userId: string) => adminService.resetPassword(userId));
export const useAssignRole = () =>
  useAdminMutation(({ userId, role }: { userId: string; role: string }) => adminService.assignRole(userId, role));
export const useResetMfa = () =>
  useAdminMutation(({ userId, reason }: { userId: string; reason: string }) => adminService.resetMfa(userId, reason));
export const useGrantPermission = () =>
  useAdminMutation(({ userId, permission }: { userId: string; permission: string }) =>
    adminService.grantPermission(userId, permission),
  );
export const useRevokePermission = () =>
  useAdminMutation(({ userId, permission }: { userId: string; permission: string }) =>
    adminService.revokePermission(userId, permission),
  );

export const useCreateRole = () => useAdminMutation((name: string) => adminService.createRole(name));
export const useRenameRole = () =>
  useAdminMutation(({ id, name }: { id: number; name: string }) => adminService.renameRole(id, name));
export const useDeleteRole = () => useAdminMutation((id: number) => adminService.deleteRole(id));

export const useCreatePermission = () => useAdminMutation((name: string) => adminService.createPermission(name));
export const useRenamePermission = () =>
  useAdminMutation(({ id, name }: { id: number; name: string }) => adminService.renamePermission(id, name));
export const useDeletePermission = () => useAdminMutation((id: number) => adminService.deletePermission(id));

export const useSaveLink = () =>
  useAdminMutation(({ id, link }: { id?: number; link: LinkInput }) =>
    id === undefined ? adminService.createLink(link) : adminService.updateLink(id, link),
  );
export const useDeleteLink = () => useAdminMutation((id: number) => adminService.deleteLink(id));

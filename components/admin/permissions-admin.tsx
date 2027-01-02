"use client";

import { KeyRound, UserPlus } from "lucide-react";
import { AccessExplainer } from "@/components/admin/access-explainer";
import { NamedItemsAdmin } from "@/components/admin/named-items-admin";
import { AsideCard } from "@/components/settings/section-aside";
import { useCreatePermission, useDeletePermission, usePermissions, useRenamePermission } from "@/hooks/admin/use-admin";
import { permissionNameSchema } from "@/schemas/admin";

export function PermissionsAdmin() {
  return (
    <NamedItemsAdmin
      title="Permissions"
      description="Fine-grained access for specific people, on top of their role."
      noun="permission"
      icon={KeyRound}
      nameSchema={permissionNameSchema}
      nameHint="Saved in lowercase, e.g. reports.view. Letters, digits, '.', '_' and '-'."
      placeholder="reports.view"
      deleteDescription={(permission) =>
        `${permission.name} is removed from every person and link that has it. This can't be undone.`
      }
      query={usePermissions()}
      create={useCreatePermission()}
      rename={useRenamePermission()}
      remove={useDeletePermission()}
      aside={
        <>
          <AsideCard icon={UserPlus} title="Give it to people">
            <p>Grant a permission to someone in Users. A person can have any number of permissions.</p>
          </AsideCard>
          <AccessExplainer />
        </>
      }
    />
  );
}

"use client";

import { ShieldCheck, Users } from "lucide-react";
import { AccessExplainer } from "@/components/admin/access-explainer";
import { NamedItemsAdmin } from "@/components/admin/named-items-admin";
import { AsideCard } from "@/components/settings/section-aside";
import { useCreateRole, useDeleteRole, useRenameRole, useRoles } from "@/hooks/admin/use-admin";
import { roleNameSchema } from "@/schemas/admin";

export function RolesAdmin() {
  return (
    <NamedItemsAdmin
      title="Roles"
      description="Groups of people that links can be shared with. Each person has exactly one role."
      noun="role"
      icon={ShieldCheck}
      nameSchema={roleNameSchema}
      nameHint="Saved in capitals, e.g. SALES_TEAM. Letters, digits and _."
      placeholder="SALES_TEAM"
      deleteDescription={(role) => `Links stop being shared with ${role.name}. A role that people still have can't be deleted.`}
      query={useRoles()}
      create={useCreateRole()}
      rename={useRenameRole()}
      remove={useDeleteRole()}
      aside={
        <>
          <AsideCard icon={Users} title="One role per person">
            <p>Change someone&apos;s role in Users. ADMIN and USER are built in and can&apos;t be renamed or deleted.</p>
          </AsideCard>
          <AccessExplainer />
        </>
      }
    />
  );
}

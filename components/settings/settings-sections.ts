import { KeyRound, LayoutGrid, LockKeyhole, MonitorSmartphone, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { routes } from "@/config/app";

export type SettingsSection = { href: string; title: string; description: string; icon: LucideIcon };

export type SettingsGroup = {
  title: string;
  /** Só ADMIN vê o grupo (a API também recusa as chamadas de quem não é). */
  adminOnly: boolean;
  sections: readonly SettingsSection[];
};

/** Grupos e seções das configurações, na ordem do menu. */
export const settingsGroups: readonly SettingsGroup[] = [
  {
    title: "Account",
    adminOnly: false,
    sections: [
      {
        href: routes.settingsSessions,
        title: "Sessions",
        description: "Devices signed in to your account. Sign out of the ones you don't recognize.",
        icon: MonitorSmartphone,
      },
      {
        href: routes.settingsPassword,
        title: "Password",
        description: "Change your password. Every device, this one included, will need to sign in again.",
        icon: LockKeyhole,
      },
    ],
  },
  {
    title: "Administration",
    adminOnly: true,
    sections: [
      {
        href: routes.settingsUsers,
        title: "Users",
        description: "Find people, change their role and permissions, and reset two-factor authentication.",
        icon: Users,
      },
      {
        href: routes.settingsLinks,
        title: "Links",
        description: "The platforms shown in the hub, and who can see each one.",
        icon: LayoutGrid,
      },
      {
        href: routes.settingsRoles,
        title: "Roles",
        description: "Groups of people that links can be shared with.",
        icon: ShieldCheck,
      },
      {
        href: routes.settingsPermissions,
        title: "Permissions",
        description: "Fine-grained access given to specific people.",
        icon: KeyRound,
      },
    ],
  },
];

export const allSettingsSections = settingsGroups.flatMap((group) => group.sections);

export const adminSectionHrefs: readonly string[] = settingsGroups
  .filter((group) => group.adminOnly)
  .flatMap((group) => group.sections.map((section) => section.href));

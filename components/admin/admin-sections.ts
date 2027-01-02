import { KeyRound, LayoutGrid, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { routes } from "@/config/app";

export type AdminSection = { href: string; title: string; description: string; icon: LucideIcon };

/** Seções da administração, na ordem do menu. */
export const adminSections: readonly AdminSection[] = [
  {
    href: routes.adminUsers,
    title: "Users",
    description: "Find people, change their role and permissions, and reset two-factor authentication.",
    icon: Users,
  },
  {
    href: routes.adminLinks,
    title: "Links",
    description: "The platforms shown in the hub, and who can see each one.",
    icon: LayoutGrid,
  },
  {
    href: routes.adminRoles,
    title: "Roles",
    description: "Groups of people that links can be shared with.",
    icon: ShieldCheck,
  },
  {
    href: routes.adminPermissions,
    title: "Permissions",
    description: "Fine-grained access given to specific people.",
    icon: KeyRound,
  },
];

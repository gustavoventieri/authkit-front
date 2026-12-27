import type { Role } from "@/config/app";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  permissions: string[];
};

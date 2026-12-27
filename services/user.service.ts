import { apiRequest } from "@/lib/api-client";
import type { CurrentUser } from "@/types";

export const userService = {
  me: async () => (await apiRequest<CurrentUser>("/me", { auth: true })).data,
};

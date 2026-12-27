"use client";

import { useQuery } from "@tanstack/react-query";
import { authKeys } from "@/hooks/auth/query-keys";
import { userService } from "@/services/user.service";

export function useAuth() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: userService.me,
    retry: false,
  });
}

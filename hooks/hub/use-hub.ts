"use client";

import { useQuery } from "@tanstack/react-query";
import { hubService } from "@/services/hub.service";

export const hubKeys = {
  links: ["hub", "links"] as const,
};

export function useHub() {
  return useQuery({ queryKey: hubKeys.links, queryFn: hubService.links });
}

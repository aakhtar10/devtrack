import { useQuery } from "@tanstack/react-query";

import {
  organizationKeys,
} from "@/features/organizations/hooks/use-organizations";

import {
  getDashboardStats,
} from "../api/dashboard.api";

export const dashboardKeys = {
  stats: (organizationId: string) =>
    [
      ...organizationKeys.detail(organizationId),
      "dashboard",
    ] as const,
};

export function useDashboardStats(
  organizationId: string
) {
  return useQuery({
    queryKey: dashboardKeys.stats(organizationId),

    queryFn: () =>
      getDashboardStats(organizationId),

    enabled: Boolean(organizationId),

    staleTime: 30 * 1000,

    refetchOnWindowFocus: true,
  });
}
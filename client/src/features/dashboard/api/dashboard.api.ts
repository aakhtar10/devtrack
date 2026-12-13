import { api } from "@/lib/api";

import type { ApiResponse } from "@/types/api.types";

import type {
  DashboardStats,
} from "../types/dashboard.types";

export async function getDashboardStats(
  organizationId: string
): Promise<DashboardStats> {
  const response = await api.get<
    ApiResponse<DashboardStats>
  >(
    `/organizations/${organizationId}/dashboard`
  );

  return response.data.data;
}
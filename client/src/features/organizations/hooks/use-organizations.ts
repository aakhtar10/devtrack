import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createOrganization,
  getOrganizations,
  getOrganizationById,
  updateOrganization,
} from "../api/organization.api";

import type {
  CreateOrganizationInput,
  UpdateOrganizationInput,
} from "../types/organization.types";

export const organizationKeys = {
  all: ["organizations"] as const,

  list: () =>
    [...organizationKeys.all, "list"] as const,

  detail: (organizationId: string) =>
    [...organizationKeys.all, organizationId] as const,
};

export function useOrganizations() {
  return useQuery({
    queryKey: organizationKeys.list(),
    queryFn: getOrganizations,
  });
}

export function useOrganization(organizationId: string) {
  return useQuery({
    queryKey: organizationKeys.detail(organizationId),

    queryFn: () => getOrganizationById(organizationId),

    enabled: Boolean(organizationId),
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateOrganizationInput) =>
      createOrganization(input),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: organizationKeys.list(),
      });
    },
  });
}

export function useUpdateOrganization(
  organizationId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateOrganizationInput) =>
      updateOrganization(organizationId, input),

    onSuccess: async (organization) => {
      queryClient.setQueryData(
        organizationKeys.detail(organizationId),
        organization
      );

      await queryClient.invalidateQueries({
        queryKey: organizationKeys.list(),
      });
    },
  });
}
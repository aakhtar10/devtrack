import { api } from "@/lib/api";

import type { ApiResponse } from "@/types/api.types";

import type {
  Organization,
  OrganizationListItem,
  OrganizationRole,
  CreateOrganizationInput,
  UpdateOrganizationInput,
} from "../types/organization.types";

type OrganizationResponseData =
  | Organization
  | { organization: Organization };

type OrganizationListResponseItem =
  | OrganizationListItem
  | {
      organization: Organization;
      role: OrganizationRole;
      membershipId?: string;
    };

function normalizeOrganization(
  data: OrganizationResponseData
): Organization {
  return "organization" in data
    ? data.organization
    : data;
}

export async function createOrganization(
  input: CreateOrganizationInput
): Promise<Organization> {
  const response = await api.post<
    ApiResponse<OrganizationResponseData>
  >("/organizations", input);

  return normalizeOrganization(response.data.data);
}

export async function getOrganizations(): Promise<
  OrganizationListItem[]
> {
  const response = await api.get<
    ApiResponse<OrganizationListResponseItem[]>
  >("/organizations");

  return response.data.data.map((item) => {
    if ("organization" in item) {
      return {
        ...item.organization,
        role: item.role,
        ...(item.membershipId !== undefined
          ? { membershipId: item.membershipId }
          : {}),
      };
    }

    return item;
  });
}

export async function getOrganizationById(
  organizationId: string
): Promise<Organization> {
  const response = await api.get<
    ApiResponse<OrganizationResponseData>
  >(`/organizations/${organizationId}`);

  return normalizeOrganization(response.data.data);
}

export async function updateOrganization(
  organizationId: string,
  input: UpdateOrganizationInput
): Promise<Organization> {
  const response = await api.patch<
    ApiResponse<OrganizationResponseData>
  >(`/organizations/${organizationId}`, input);

  return normalizeOrganization(response.data.data);
}
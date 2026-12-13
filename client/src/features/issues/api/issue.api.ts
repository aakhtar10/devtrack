import { api } from "@/lib/api";

import type { ApiResponse } from "@/types/api.types";

import type {
  Issue,
  IssueFilters,
  CreateIssueInput,
  UpdateIssueInput,
  DeleteIssueResponse,
} from "../types/issue.types";

// Create issue
export async function createIssue(
  organizationId: string,
  input: CreateIssueInput
): Promise<Issue> {
  const response = await api.post<ApiResponse<Issue>>(
    `/organizations/${organizationId}/issues`,
    input
  );

  return response.data.data;
}

// Get all issues with optional filters
export async function getIssues(
  organizationId: string,
  filters: IssueFilters = {}
): Promise<Issue[]> {
  const response = await api.get<ApiResponse<Issue[]>>(
    `/organizations/${organizationId}/issues`,
    {
      params: filters,
    }
  );

  return response.data.data;
}

// Get issue by ID
export async function getIssueById(
  organizationId: string,
  issueId: string
): Promise<Issue> {
  const response = await api.get<ApiResponse<Issue>>(
    `/organizations/${organizationId}/issues/${issueId}`
  );

  return response.data.data;
}

// Update issue
export async function updateIssue(
  organizationId: string,
  issueId: string,
  input: UpdateIssueInput
): Promise<Issue> {
  const response = await api.patch<ApiResponse<Issue>>(
    `/organizations/${organizationId}/issues/${issueId}`,
    input
  );

  return response.data.data;
}

// Delete issue
export async function deleteIssue(
  organizationId: string,
  issueId: string
): Promise<DeleteIssueResponse> {
  const response = await api.delete<
    ApiResponse<DeleteIssueResponse>
  >(`/organizations/${organizationId}/issues/${issueId}`);

  return response.data.data;
}
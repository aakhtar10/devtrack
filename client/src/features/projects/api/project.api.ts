import { api } from "@/lib/api";

import type { ApiResponse } from "@/types/api.types";

import type {
  Project,
  CreateProjectInput,
  UpdateProjectInput,
  DeleteProjectResponse,
} from "../types/project.types";

// Create project
export async function createProject(
  organizationId: string,
  input: CreateProjectInput
): Promise<Project> {
  const response = await api.post<ApiResponse<Project>>(
    `/organizations/${organizationId}/projects`,
    input
  );

  return response.data.data;
}

// Get all organization projects
export async function getProjects(
  organizationId: string
): Promise<Project[]> {
  const response = await api.get<ApiResponse<Project[]>>(
    `/organizations/${organizationId}/projects`
  );

  return response.data.data;
}

// Get project by ID
export async function getProjectById(
  organizationId: string,
  projectId: string
): Promise<Project> {
  const response = await api.get<ApiResponse<Project>>(
    `/organizations/${organizationId}/projects/${projectId}`
  );

  return response.data.data;
}

// Update project
export async function updateProject(
  organizationId: string,
  projectId: string,
  input: UpdateProjectInput
): Promise<Project> {
  const response = await api.patch<ApiResponse<Project>>(
    `/organizations/${organizationId}/projects/${projectId}`,
    input
  );

  return response.data.data;
}

// Delete project and associated issues
export async function deleteProject(
  organizationId: string,
  projectId: string
): Promise<DeleteProjectResponse> {
  const response = await api.delete<
    ApiResponse<DeleteProjectResponse>
  >(
    `/organizations/${organizationId}/projects/${projectId}`
  );

  return response.data.data;
}
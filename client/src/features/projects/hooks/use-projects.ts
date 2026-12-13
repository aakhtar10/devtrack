import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  organizationKeys,
} from "@/features/organizations/hooks/use-organizations";

import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../api/project.api";

import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "../types/project.types";

// Project query keys
export const projectKeys = {
  all: (organizationId: string) =>
    [
      ...organizationKeys.detail(organizationId),
      "projects",
    ] as const,

  list: (organizationId: string) =>
    [
      ...projectKeys.all(organizationId),
      "list",
    ] as const,

  detail: (organizationId: string, projectId: string) =>
    [
      ...projectKeys.all(organizationId),
      projectId,
    ] as const,
};

// Fetch all organization projects
export function useProjects(organizationId: string) {
  return useQuery({
    queryKey: projectKeys.list(organizationId),

    queryFn: () => getProjects(organizationId),

    enabled: Boolean(organizationId),
  });
}

// Fetch a single project
export function useProject(
  organizationId: string,
  projectId: string
) {
  return useQuery({
    queryKey: projectKeys.detail(
      organizationId,
      projectId
    ),

    queryFn: () =>
      getProjectById(organizationId, projectId),

    enabled: Boolean(organizationId && projectId),
  });
}

// Create project
export function useCreateProject(
  organizationId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateProjectInput) =>
      createProject(organizationId, input),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.list(organizationId),
        }),

        queryClient.invalidateQueries({
          queryKey: [
            ...organizationKeys.detail(organizationId),
            "dashboard",
          ],
        }),
      ]);
    },
  });
}

// Update project
export function useUpdateProject(
  organizationId: string,
  projectId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateProjectInput) =>
      updateProject(organizationId, projectId, input),

    onSuccess: async (project) => {
      queryClient.setQueryData(
        projectKeys.detail(organizationId, projectId),
        project
      );

      await queryClient.invalidateQueries({
        queryKey: projectKeys.list(organizationId),
      });
    },
  });
}

// Delete project
export function useDeleteProject(
  organizationId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) =>
      deleteProject(organizationId, projectId),

    onSuccess: async (_, projectId) => {
      // Remove deleted project from cache
      queryClient.removeQueries({
        queryKey: projectKeys.detail(
          organizationId,
          projectId
        ),
        exact: true,
      });

      // Refresh affected data
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.list(organizationId),
        }),

        queryClient.invalidateQueries({
          queryKey: [
            ...organizationKeys.detail(organizationId),
            "issues",
          ],
        }),

        queryClient.invalidateQueries({
          queryKey: [
            ...organizationKeys.detail(organizationId),
            "dashboard",
          ],
        }),
      ]);
    },
  });
}
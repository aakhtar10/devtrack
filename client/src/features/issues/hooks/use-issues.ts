import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  organizationKeys,
} from "@/features/organizations/hooks/use-organizations";

import {
  createIssue,
  getIssues,
  getIssueById,
  updateIssue,
  deleteIssue,
} from "../api/issue.api";

import type {
  IssueFilters,
  CreateIssueInput,
  UpdateIssueInput,
} from "../types/issue.types";

// Issue query keys
export const issueKeys = {
  all: (organizationId: string) =>
    [
      ...organizationKeys.detail(organizationId),
      "issues",
    ] as const,

  lists: (organizationId: string) =>
    [
      ...issueKeys.all(organizationId),
      "list",
    ] as const,

  list: (
    organizationId: string,
    filters: IssueFilters = {}
  ) =>
    [
      ...issueKeys.lists(organizationId),
      filters,
    ] as const,

  detail: (
    organizationId: string,
    issueId: string
  ) =>
    [
      ...issueKeys.all(organizationId),
      "detail",
      issueId,
    ] as const,
};

// Get all issues with optional filters
export function useIssues(
  organizationId: string,
  filters: IssueFilters = {}
) {
  return useQuery({
    queryKey: issueKeys.list(
      organizationId,
      filters
    ),

    queryFn: () =>
      getIssues(organizationId, filters),

    enabled: Boolean(organizationId),
  });
}

// Get a single issue
export function useIssue(
  organizationId: string,
  issueId: string
) {
  return useQuery({
    queryKey: issueKeys.detail(
      organizationId,
      issueId
    ),

    queryFn: () =>
      getIssueById(organizationId, issueId),

    enabled: Boolean(organizationId && issueId),
  });
}

// Create issue
export function useCreateIssue(
  organizationId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateIssueInput) =>
      createIssue(organizationId, input),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: issueKeys.lists(organizationId),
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

// Update mutation arguments
interface UpdateIssueVariables {
  issueId: string;
  input: UpdateIssueInput;
}

// Update issue
export function useUpdateIssue(
  organizationId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      issueId,
      input,
    }: UpdateIssueVariables) =>
      updateIssue(organizationId, issueId, input),

    onSuccess: async (issue) => {
      // Update individual issue cache
      queryClient.setQueryData(
        issueKeys.detail(
          organizationId,
          issue.id
        ),
        issue
      );

      // Refresh filtered lists and dashboard
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: issueKeys.lists(organizationId),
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

// Delete issue
export function useDeleteIssue(
  organizationId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (issueId: string) =>
      deleteIssue(organizationId, issueId),

    onSuccess: async (_, issueId) => {
      // Remove deleted issue from cache
      queryClient.removeQueries({
        queryKey: issueKeys.detail(
          organizationId,
          issueId
        ),
        exact: true,
      });

      // Refresh affected data
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: issueKeys.lists(organizationId),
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
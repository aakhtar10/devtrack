import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  organizationKeys,
} from "@/features/organizations/hooks/use-organizations";

import {
  getMembers,
  inviteMember,
  getOrganizationInvitations,
  cancelInvitation,
  getMyInvitations,
  acceptInvitation,
  declineInvitation,
} from "../api/membership.api";

import type {
  InviteMemberInput,
} from "../types/membership.types";

// Query keys
export const membershipKeys = {
  members: (organizationId: string) =>
    [
      ...organizationKeys.detail(organizationId),
      "members",
    ] as const,

  invitations: (organizationId: string) =>
    [
      ...organizationKeys.detail(organizationId),
      "invitations",
    ] as const,

  myInvitations: () => ["my-invitations"] as const,
};

// Get active members
export function useMembers(organizationId: string) {
  return useQuery({
    queryKey: membershipKeys.members(organizationId),

    queryFn: () => getMembers(organizationId),

    enabled: Boolean(organizationId),
  });
}

// Get organization invitations
export function useOrganizationInvitations(
  organizationId: string,
  enabled = true
) {
  return useQuery({
    queryKey: membershipKeys.invitations(organizationId),

    queryFn: () =>
      getOrganizationInvitations(organizationId),

    enabled: Boolean(organizationId) && enabled,
  });
}

// Invite developer
export function useInviteMember(
  organizationId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: InviteMemberInput) =>
      inviteMember(organizationId, input),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: membershipKeys.invitations(
          organizationId
        ),
      });
    },
  });
}

// Cancel organization invitation
export function useCancelInvitation(
  organizationId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (membershipId: string) =>
      cancelInvitation(organizationId, membershipId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: membershipKeys.invitations(
          organizationId
        ),
      });
    },
  });
}

// Get received invitations
export function useMyInvitations() {
  return useQuery({
    queryKey: membershipKeys.myInvitations(),

    queryFn: getMyInvitations,
  });
}

// Accept invitation
export function useAcceptInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (membershipId: string) =>
      acceptInvitation(membershipId),

    onSuccess: async (membership) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: membershipKeys.myInvitations(),
        }),

        queryClient.invalidateQueries({
          queryKey: organizationKeys.list(),
        }),

        queryClient.invalidateQueries({
          queryKey: organizationKeys.detail(
            membership.organizationId
          ),
        }),
      ]);
    },
  });
}

// Decline invitation
export function useDeclineInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (membershipId: string) =>
      declineInvitation(membershipId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: membershipKeys.myInvitations(),
      });
    },
  });
}
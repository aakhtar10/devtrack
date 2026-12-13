import { useState } from "react";

import {
  Users,
  Mail,
  Search,
  XCircle,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { toast } from "sonner";
import axios from "axios";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  useOrganizationWorkspace,
} from "@/features/organizations/hooks/use-organization-workspace";

import {
  useMembers,
  useOrganizationInvitations,
  useCancelInvitation,
} from "../hooks/use-memberships";

import { MembersTable } from "../components/members-table";

import {
  InviteMemberDialog,
} from "../components/invite-member-dialog";

import type { ApiErrorResponse } from "@/types/api.types";

export function TeamPage() {
  const organization = useOrganizationWorkspace();

  const isAdmin = organization.role === "admin";

  const [search, setSearch] = useState("");

  const membersQuery = useMembers(organization.id);

  const invitationsQuery = useOrganizationInvitations(
    organization.id,
    isAdmin
  );

  const cancelMutation = useCancelInvitation(
    organization.id
  );

  const members = membersQuery.data ?? [];

  const invitations = invitationsQuery.data ?? [];

  const searchTerm = search.trim().toLowerCase();

  const filteredMembers = members.filter((member) => {
    return (
      (member.user?.name ?? "")
        .toLowerCase()
        .includes(searchTerm) ||
      (member.user?.email ?? "")
        .toLowerCase()
        .includes(searchTerm)
    );
  });

  async function handleCancelInvitation(
    membershipId: string
  ) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this invitation?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await cancelMutation.mutateAsync(membershipId);

      toast.success("Invitation cancelled successfully");
    } catch (error: unknown) {
      let message = "Failed to cancel invitation.";

      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        if (error.response && error.response.status < 500) {
          message = error.response.data?.message ?? message;
        }
      }

      toast.error(message);
    }
  }

  return (
    <div className="space-y-8">

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            Team members
          </h1>

          <p className="text-sm text-muted-foreground">
            Manage developers in {organization.name}.
          </p>
        </div>

        {isAdmin && (
          <InviteMemberDialog
            key={organization.id}
            organizationId={organization.id}
          />
        )}

      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2">

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">
              Active members
            </CardTitle>

            <Users className="size-4 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            <div className="text-3xl font-semibold">
              {membersQuery.data
                ? members.length
                : "—"}
            </div>
          </CardContent>
        </Card>

        {isAdmin && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">
                Pending invitations
              </CardTitle>

              <Mail className="size-4 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-3xl font-semibold">
                {invitationsQuery.data
                  ? invitations.length
                  : "—"}
              </div>
            </CardContent>
          </Card>
        )}

      </div>

      {/* Active members */}
      <section className="space-y-4">

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <h2 className="text-lg font-semibold">
            Active members
          </h2>

          <div className="relative w-full sm:max-w-xs">

            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Search developers..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search developers by name or email"
              className="pl-9"
            />

          </div>
        </div>

        {/* Members loading */}
        {membersQuery.isPending && (
          <Skeleton className="h-64 w-full rounded-xl" />
        )}

        {/* Members error */}
        {membersQuery.isError && !membersQuery.data && (
          <div
            role="alert"
            className="flex flex-col items-center gap-4 rounded-xl border p-8"
          >
            <p className="text-sm text-muted-foreground">
              Failed to load members.
            </p>

            <Button
              variant="outline"
              onClick={() => void membersQuery.refetch()}
              disabled={membersQuery.isFetching}
            >
              <RefreshCw className="size-4" />
              Try again
            </Button>
          </div>
        )}

        {/* Members table */}
        {membersQuery.data && (
          <MembersTable members={filteredMembers} />
        )}

      </section>

      {/* Pending invitations — admin only */}
      {isAdmin && (
        <section className="space-y-4">

          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">
              Pending invitations
            </h2>

            {invitationsQuery.data && (
              <Badge variant="secondary">
                {invitations.length}
              </Badge>
            )}
          </div>

          {/* Invitations loading */}
          {invitationsQuery.isPending && (
            <Skeleton className="h-24 w-full rounded-xl" />
          )}

          {/* Invitations error */}
          {invitationsQuery.isError &&
            !invitationsQuery.data && (
              <div
                role="alert"
                className="flex flex-col items-center gap-3 rounded-xl border p-6"
              >
                <p className="text-sm text-muted-foreground">
                  Failed to load invitations.
                </p>

                <Button
                  variant="outline"
                  onClick={() =>
                    void invitationsQuery.refetch()
                  }
                  disabled={invitationsQuery.isFetching}
                >
                  Try again
                </Button>
              </div>
            )}

          {/* Empty invitations */}
          {invitationsQuery.data &&
            invitations.length === 0 && (
              <div className="rounded-xl border border-dashed p-8 text-center">
                <Mail className="mx-auto mb-3 size-6 text-muted-foreground" />

                <p className="text-sm text-muted-foreground">
                  No pending invitations.
                </p>
              </div>
            )}

          {/* Pending invitation list */}
          {invitations.length > 0 && (
            <div className="divide-y rounded-xl border">

              {invitations.map((invitation) => (
                <div
                  key={invitation.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4"
                >

                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <Mail className="size-4 text-muted-foreground" />
                    </div>

                    <div className="space-y-1">
                      <p className="text-sm font-medium">
                        {invitation.user?.name ??
                          "Invited developer"}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {invitation.user?.email ?? "—"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">

                    <Badge
                      variant="outline"
                      className="border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    >
                      Pending
                    </Badge>

                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={cancelMutation.isPending}
                      className="text-destructive hover:text-destructive"
                      onClick={() =>
                        void handleCancelInvitation(
                          invitation.id
                        )
                      }
                    >
                      {cancelMutation.isPending &&
                      cancelMutation.variables === invitation.id ? (
                        <LoaderCircle className="size-4 animate-spin" />
                      ) : (
                        <XCircle className="size-4" />
                      )}

                      Cancel
                    </Button>

                  </div>

                </div>
              ))}

            </div>
          )}

        </section>
      )}

    </div>
  );
}
import { Link } from "react-router-dom";

import {
  Building2,
  Layers,
  LogOut,
  RefreshCw,
  AlertCircle,
  Inbox,
  Mail,
  ArrowRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import { useAuth } from "@/features/auth/hooks/use-auth";

import {
  useMyInvitations,
} from "@/features/memberships/hooks/use-memberships";

import {
  useOrganizations,
} from "../hooks/use-organizations";

import {
  OrganizationCard,
} from "../components/organization-card";

import {
  CreateOrganizationDialog,
} from "../components/create-organization-dialog";

// Organization loading skeleton
function OrganizationSkeleton() {
  return (
    <div className="space-y-4 rounded-xl border p-6">

      <Skeleton className="size-12 rounded-xl" />

      <Skeleton className="h-5 w-2/3" />

      <Skeleton className="h-4 w-full" />

      <Skeleton className="h-4 w-4/5" />

      <div className="border-t pt-4">
        <Skeleton className="h-5 w-16" />
      </div>

    </div>
  );
}

export function OrganizationsPage() {
  const { user, logout } = useAuth();

  // Fetch organizations
  const {
    data: organizations,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useOrganizations();

  // Fetch received invitations
  const {
    data: invitations,
  } = useMyInvitations();

  const pendingCount = invitations?.length ?? 0;

  return (
    <div className="min-h-svh bg-background text-foreground">

      {/* Header */}
      <header className="border-b bg-card">

        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

          {/* Logo */}
          <Link
            to="/organizations"
            className="flex items-center gap-3"
          >
            <div className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Layers className="size-5" />
            </div>

            <span className="text-lg font-semibold tracking-tight">
              DevTrack
            </span>
          </Link>

          {/* Header actions */}
          <div className="flex items-center gap-4">

            {/* Invitations button */}
            <Button variant="outline" asChild>

              <Link
                to="/invitations"
                aria-label={`Invitations${
                  pendingCount > 0
                    ? `, ${pendingCount} pending`
                    : ""
                }`}
              >
                <Inbox className="size-4" />

                <span className="hidden sm:inline">
                  Invitations
                </span>

                {pendingCount > 0 && (
                  <Badge className="ml-1 bg-indigo-600 text-white">
                    {pendingCount}
                  </Badge>
                )}

              </Link>

            </Button>

            {/* User information */}
            <div className="hidden text-right sm:block">

              <p className="text-sm font-medium">
                {user?.name}
              </p>

              <p className="text-xs text-muted-foreground">
                {user?.email}
              </p>

            </div>

            {/* Logout */}
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              aria-label="Logout"
            >
              <LogOut className="size-4" />
            </Button>

          </div>

        </div>

      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl space-y-8 px-6 py-12">

        {/* Pending invitations notification */}
        {pendingCount > 0 && (
          <div className="flex flex-col gap-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-start gap-3">

              <div className="shrink-0 rounded-lg bg-indigo-500/10 p-3">
                <Mail className="size-5 text-indigo-600 dark:text-indigo-400" />
              </div>

              <div className="space-y-1">

                <h2 className="text-sm font-semibold">
                  You have {pendingCount} pending{" "}
                  {pendingCount === 1
                    ? "invitation"
                    : "invitations"}
                </h2>

                <p className="text-sm text-muted-foreground">
                  Other organizations have invited you to join
                  their workspaces.
                </p>

              </div>

            </div>

            <Button
              asChild
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <Link to="/invitations">
                View invitations

                <ArrowRight className="size-4" />
              </Link>
            </Button>

          </div>
        )}

        {/* Page heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="space-y-2">

            <h1 className="text-3xl font-semibold tracking-tight">
              Your organizations
            </h1>

            <p className="text-sm text-muted-foreground">
              Select a workspace to continue or create a new
              organization.
            </p>

          </div>

          <CreateOrganizationDialog />

        </div>

        {/* Loading state */}
        {isPending && (
          <div
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading organizations"
            aria-busy="true"
          >
            {Array.from({ length: 3 }).map((_, index) => (
              <OrganizationSkeleton key={index} />
            ))}
          </div>
        )}

        {/* Error state */}
        {isError && !organizations && (
          <div
            role="alert"
            className="flex flex-col items-center justify-center gap-4 rounded-xl border border-destructive/20 px-6 py-16 text-center"
          >

            <div className="rounded-full bg-destructive/10 p-3">
              <AlertCircle className="size-6 text-destructive" />
            </div>

            <div className="space-y-2">

              <h2 className="font-semibold">
                Failed to load organizations
              </h2>

              <p className="text-sm text-muted-foreground">
                Something went wrong while fetching your
                organizations.
              </p>

            </div>

            <Button
              variant="outline"
              disabled={isFetching}
              onClick={() => void refetch()}
            >

              <RefreshCw
                className={`size-4 ${
                  isFetching ? "animate-spin" : ""
                }`}
              />

              Try again

            </Button>

          </div>
        )}

        {/* Empty organization state */}
        {organizations && organizations.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-20 text-center">

            <div className="mb-5 rounded-2xl bg-muted p-4">
              <Building2 className="size-8 text-muted-foreground" />
            </div>

            <h2 className="text-lg font-semibold">
              No organizations yet
            </h2>

            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Create your own organization or accept an
              invitation to start collaborating with a
              developer team.
            </p>

            {/* View invitations */}
            <div className="mt-6 flex flex-wrap justify-center gap-3">

              <Button variant="outline" asChild>

                <Link to="/invitations">

                  <Inbox className="size-4" />

                  View invitations

                  {pendingCount > 0 && (
                    <Badge variant="secondary">
                      {pendingCount}
                    </Badge>
                  )}

                </Link>

              </Button>

            </div>

          </div>
        )}

        {/* Organization grid */}
        {organizations && organizations.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {organizations.map((organization) => (
              <OrganizationCard
                key={organization.id}
                organization={organization}
              />
            ))}

          </div>
        )}

      </main>

    </div>
  );
}
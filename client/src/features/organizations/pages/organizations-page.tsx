import {
  Building2,
  Layers,
  LogOut,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { useAuth } from "@/features/auth/hooks/use-auth";

import { useOrganizations } from "../hooks/use-organizations";

import { OrganizationCard } from "../components/organization-card";

import {
  CreateOrganizationDialog,
} from "../components/create-organization-dialog";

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

  const {
    data: organizations,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useOrganizations();

  return (
    <div className="min-h-svh bg-background text-foreground">

      {/* Header */}
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Layers className="size-5" />
            </div>

            <span className="text-lg font-semibold tracking-tight">
              DevTrack
            </span>
          </div>

          {/* User section */}
          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">
                {user?.name}
              </p>

              <p className="text-xs text-muted-foreground">
                {user?.email}
              </p>
            </div>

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

        {/* Empty state */}
        {organizations && organizations.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-20 text-center">

            <div className="mb-5 rounded-2xl bg-muted p-4">
              <Building2 className="size-8 text-muted-foreground" />
            </div>

            <h2 className="text-lg font-semibold">
              No organizations yet
            </h2>

            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Create your first organization to start managing
              projects, tracking issues and collaborating with
              your team.
            </p>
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
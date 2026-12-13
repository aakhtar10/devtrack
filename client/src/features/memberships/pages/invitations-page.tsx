import { Link } from "react-router-dom";

import {
  Layers,
  ArrowLeft,
  Inbox,
  AlertCircle,
  RefreshCw,
  LogOut,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import { useAuth } from "@/features/auth/hooks/use-auth";

import { useMyInvitations } from "../hooks/use-memberships";

import { InvitationCard } from "../components/invitation-card";

export function InvitationsPage() {
  const { user, logout } = useAuth();

  const {
    data: invitations,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useMyInvitations();

  return (
    <div className="min-h-svh bg-background text-foreground">

      {/* Header */}
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

          <Link
            to="/organizations"
            className="flex items-center gap-3"
          >
            <div className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Layers className="size-5" />
            </div>

            <span className="text-lg font-semibold">
              DevTrack
            </span>
          </Link>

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

        {/* Back navigation */}
        <Link
          to="/organizations"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to organizations
        </Link>

        {/* Page heading */}
        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">
              Your invitations
            </h1>

            <p className="text-sm text-muted-foreground">
              Review invitations to join developer organizations.
            </p>
          </div>

          {invitations && (
            <Badge variant="secondary">
              {invitations.length} pending
            </Badge>
          )}

        </div>

        {/* Loading state */}
        {isPending && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="space-y-5 rounded-xl border p-6"
              >
                <Skeleton className="size-12 rounded-xl" />
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}

          </div>
        )}

        {/* Error state */}
        {isError && !invitations && (
          <div
            role="alert"
            className="flex flex-col items-center gap-4 rounded-xl border border-destructive/20 px-6 py-16 text-center"
          >

            <AlertCircle className="size-8 text-destructive" />

            <div className="space-y-2">
              <h2 className="font-semibold">
                Failed to load invitations
              </h2>

              <p className="text-sm text-muted-foreground">
                Something went wrong while fetching your
                invitations.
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
        {invitations && invitations.length === 0 && (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed px-6 py-20 text-center">

            <div className="rounded-2xl bg-muted p-5">
              <Inbox className="size-8 text-muted-foreground" />
            </div>

            <h2 className="text-lg font-semibold">
              No pending invitations
            </h2>

            <p className="max-w-sm text-sm text-muted-foreground">
              When an organization invites you to join, the
              invitation will appear here.
            </p>

            <Button variant="outline" asChild>
              <Link to="/organizations">
                View organizations
              </Link>
            </Button>

          </div>
        )}

        {/* Received invitations */}
        {invitations && invitations.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {invitations.map((invitation) => (
              <InvitationCard
                key={invitation.id}
                invitation={invitation}
              />
            ))}

          </div>
        )}

      </main>
    </div>
  );
}
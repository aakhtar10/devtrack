import { Link } from "react-router-dom";

import { useQueryClient } from "@tanstack/react-query";

import {
  RefreshCw,
  AlertCircle,
  FolderKanban,
} from "lucide-react";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  useAuth,
} from "@/features/auth/hooks/use-auth";

import {
  useOrganizationWorkspace,
} from "@/features/organizations/hooks/use-organization-workspace";

import {
  issueKeys,
} from "@/features/issues/hooks/use-issues";

import {
  projectKeys,
} from "@/features/projects/hooks/use-projects";

import {
  CreateIssueDialog,
} from "@/features/issues/components/create-issue-dialog";

import {
  useDashboardStats,
} from "../hooks/use-dashboard";

import {
  DashboardStatsCards,
} from "../components/dashboard-stats";

import {
  IssueStatusChart,
} from "../components/issue-status-chart";

import {
  CompletionOverview,
} from "../components/completion-overview";

import {
  RecentIssues,
} from "../components/recent-issues";

export function DashboardPage() {
  const organization = useOrganizationWorkspace();

  const { user } = useAuth();

  const queryClient = useQueryClient();

  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    data: stats,
    isPending,
    isError,
    refetch,
  } = useDashboardStats(organization.id);

  async function handleRefresh() {
    setIsRefreshing(true);

    try {
      await Promise.all([
        refetch(),

        queryClient.invalidateQueries({
          queryKey: issueKeys.lists(organization.id),
        }),

        queryClient.invalidateQueries({
          queryKey: projectKeys.list(organization.id),
        }),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }

  const firstName = user?.name.split(" ")[0];

  return (
    <div className="space-y-8">

      {/* Dashboard header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

        <div className="space-y-2">

          <h1 className="text-3xl font-semibold tracking-tight">
            Dashboard
          </h1>

          <p className="text-sm text-muted-foreground">
            Welcome back{firstName ? `, ${firstName}` : ""}.
            Here's what's happening in{" "}
            {organization.name}.
          </p>

        </div>

        {/* Quick actions */}
        <div className="flex flex-wrap items-center gap-3">

          <Button
            variant="outline"
            disabled={isRefreshing || isPending}
            onClick={() => void handleRefresh()}
          >
            <RefreshCw
              className={`size-4 ${
                isRefreshing ? "animate-spin" : ""
              }`}
            />

            Refresh
          </Button>

          <Button variant="outline" asChild>

            <Link
              to={`/organizations/${organization.id}/projects`}
            >
              <FolderKanban className="size-4" />

              Projects
            </Link>

          </Button>

          <CreateIssueDialog
            key={organization.id}
            organizationId={organization.id}
          />

        </div>

      </div>

      {/* Dashboard error */}
      {isError && !stats && (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-xl border border-destructive/20 px-6 py-16 text-center"
        >

          <AlertCircle className="size-8 text-destructive" />

          <h2 className="text-lg font-semibold">
            Failed to load dashboard
          </h2>

          <p className="text-sm text-muted-foreground">
            Unable to retrieve organization statistics.
          </p>

          <Button
            variant="outline"
            disabled={isRefreshing}
            onClick={() => void handleRefresh()}
          >
            Try again
          </Button>

        </div>
      )}

      {/* Statistics cards */}
      {(isPending || stats) && (
        <DashboardStatsCards
          stats={stats}
          isLoading={isPending}
        />
      )}

      {/* Charts loading */}
      {isPending && (
        <div className="grid gap-6 lg:grid-cols-2">

          <Skeleton className="h-96 rounded-xl" />

          <Skeleton className="h-96 rounded-xl" />

        </div>
      )}

      {/* Dashboard charts */}
      {stats && (
        <div className="grid gap-6 lg:grid-cols-2">

          <IssueStatusChart stats={stats} />

          <CompletionOverview stats={stats} />

        </div>
      )}

      {/* Recent issues */}
      <RecentIssues
        organizationId={organization.id}
      />

    </div>
  );
}
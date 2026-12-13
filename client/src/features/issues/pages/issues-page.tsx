import { useEffect, useState } from "react";

import {
  LayoutGrid,
  List,
  ListTodo,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import {
  useAuth,
} from "@/features/auth/hooks/use-auth";

import {
  useOrganizationWorkspace,
} from "@/features/organizations/hooks/use-organization-workspace";

import {
  useProjects,
} from "@/features/projects/hooks/use-projects";

import {
  useMembers,
} from "@/features/memberships/hooks/use-memberships";

import { useIssues } from "../hooks/use-issues";

import {
  CreateIssueDialog,
} from "../components/create-issue-dialog";

import {
  EditIssueDialog,
} from "../components/edit-issue-dialog";

import {
  DeleteIssueDialog,
} from "../components/delete-issue-dialog";

import { IssueTable } from "../components/issue-table";

import {
  IssueFilters,
} from "../components/issue-filters";

import {
  KanbanBoard,
} from "../components/kanban-board";

import type {
  Issue,
  IssueFilters as IssueFiltersType,
  IssueViewMode,
} from "../types/issue.types";

interface IssuesContentProps {
  organizationId: string;
  isAdmin: boolean;
  projectId?: string;
}

export function IssuesContent({
  organizationId,
  isAdmin,
  projectId,
}: IssuesContentProps) {
  const { user } = useAuth();

  const [view, setView] =
    useState<IssueViewMode>("table");

  const [filters, setFilters] =
    useState<IssueFiltersType>({});

  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [editingIssue, setEditingIssue] =
    useState<Issue | null>(null);

  const [deletingIssue, setDeletingIssue] =
    useState<Issue | null>(null);

  // Debounce search requests
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(
        filters.search?.trim() ?? ""
      );
    }, 350);

    return () => clearTimeout(timer);
  }, [filters.search]);

  // Build API filters
  const activeFilters: IssueFiltersType = {
    ...filters,
  };

  if (debouncedSearch) {
    activeFilters.search = debouncedSearch;
  } else {
    delete activeFilters.search;
  }

  // Restrict issues to a particular project
  if (projectId) {
    activeFilters.projectId = projectId;
  }

  const issuesQuery = useIssues(
    organizationId,
    activeFilters
  );

  const projectsQuery = useProjects(organizationId);

  const membersQuery = useMembers(organizationId);

  const issues = issuesQuery.data ?? [];

  const projects = projectsQuery.data ?? [];

  const members = membersQuery.data ?? [];

  const isPending =
    issuesQuery.isPending ||
    projectsQuery.isPending ||
    membersQuery.isPending;

  const isError =
    issuesQuery.isError ||
    projectsQuery.isError ||
    membersQuery.isError;

  const hasFilters = Object.keys(filters).length > 0;

  function handleRetry() {
    void issuesQuery.refetch();
    void projectsQuery.refetch();
    void membersQuery.refetch();
  }

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="space-y-2">
          <div className="flex items-center gap-3">

            <h1 className="text-3xl font-semibold tracking-tight">
              {projectId ? "Project issues" : "Issues"}
            </h1>

            {issuesQuery.data && (
              <Badge variant="secondary">
                {issues.length}
              </Badge>
            )}

          </div>

          <p className="text-sm text-muted-foreground">
            Track, assign and manage your team's issues.
          </p>
        </div>

        <CreateIssueDialog
          organizationId={organizationId}
          {...(projectId ? { projectId } : {})}
        />

      </div>

      {/* View switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-1 rounded-lg border p-1">

          <Button
            size="sm"
            variant={
              view === "table" ? "secondary" : "ghost"
            }
            aria-pressed={view === "table"}
            onClick={() => setView("table")}
          >
            <List className="size-4" />
            Table
          </Button>

          <Button
            size="sm"
            variant={
              view === "kanban" ? "secondary" : "ghost"
            }
            aria-pressed={view === "kanban"}
            onClick={() => setView("kanban")}
          >
            <LayoutGrid className="size-4" />
            Board
          </Button>

        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={issuesQuery.isFetching}
          onClick={() => void issuesQuery.refetch()}
        >
          <RefreshCw
            className={`size-4 ${
              issuesQuery.isFetching
                ? "animate-spin"
                : ""
            }`}
          />

          Refresh
        </Button>

      </div>

      {/* Filters */}
      <IssueFilters
        filters={filters}
        projects={projects}
        members={members}
        onChange={setFilters}
        hideProjectFilter={Boolean(projectId)}
      />

      {/* Loading state */}
      {isPending && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-14 w-full rounded-lg"
            />
          ))}
        </div>
      )}

      {/* Error state */}
      {!isPending && isError && (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-xl border p-12 text-center"
        >
          <AlertCircle className="size-8 text-destructive" />

          <h2 className="font-semibold">
            Failed to load issue data
          </h2>

          <Button variant="outline" onClick={handleRetry}>
            <RefreshCw className="size-4" />
            Try again
          </Button>
        </div>
      )}

      {/* Empty state */}
      {!isPending && !isError && issues.length === 0 && (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed px-6 py-20 text-center">

          <div className="rounded-xl bg-muted p-4">
            <ListTodo className="size-8 text-muted-foreground" />
          </div>

          <h2 className="text-lg font-semibold">
            {hasFilters
              ? "No matching issues"
              : "No issues yet"}
          </h2>

          <p className="text-sm text-muted-foreground">
            {hasFilters
              ? "Try changing your search or filters."
              : "Create your first issue to start tracking work."}
          </p>

          {hasFilters && (
            <Button
              variant="outline"
              onClick={() => setFilters({})}
            >
              Clear filters
            </Button>
          )}

        </div>
      )}

      {/* Table view */}
      {!isPending &&
        !isError &&
        issues.length > 0 &&
        view === "table" && (
          <IssueTable
            issues={issues}
            projects={projects}
            members={members}
            currentUserId={user.id}
            isAdmin={isAdmin}
            onEdit={setEditingIssue}
            onDelete={setDeletingIssue}
          />
        )}

      {/* Kanban view */}
      {!isPending &&
        !isError &&
        issues.length > 0 &&
        view === "kanban" && (
          <KanbanBoard
            organizationId={organizationId}
            issues={issues}
            projects={projects}
            members={members}
            currentUserId={user.id}
            isAdmin={isAdmin}
            onEdit={setEditingIssue}
            onDelete={setDeletingIssue}
          />
        )}

      {/* Edit issue */}
      {editingIssue && (
        <EditIssueDialog
          key={editingIssue.id}
          organizationId={organizationId}
          issue={editingIssue}
          onClose={() => setEditingIssue(null)}
        />
      )}

      {/* Delete issue */}
      {deletingIssue && (
        <DeleteIssueDialog
          key={deletingIssue.id}
          organizationId={organizationId}
          issue={deletingIssue}
          onClose={() => setDeletingIssue(null)}
        />
      )}

    </div>
  );
}

export function IssuesPage() {
  const organization = useOrganizationWorkspace();

  return (
    <IssuesContent
      key={organization.id}
      organizationId={organization.id}
      isAdmin={organization.role === "admin"}
    />
  );
}
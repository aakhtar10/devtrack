import { Link } from "react-router-dom";

import {
  ArrowRight,
  ListTodo,
  RefreshCw,
} from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";

import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  useIssues,
} from "@/features/issues/hooks/use-issues";

import {
  useProjects,
} from "@/features/projects/hooks/use-projects";

import {
  IssueStatusBadge,
} from "@/features/issues/components/issue-status-badge";

import {
  IssuePriorityBadge,
} from "@/features/issues/components/issue-priority-badge";

interface RecentIssuesProps {
  organizationId: string;
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function RecentIssues({
  organizationId,
}: RecentIssuesProps) {
  const issuesQuery = useIssues(organizationId);

  const projectsQuery = useProjects(organizationId);

  const issues = issuesQuery.data ?? [];

  const projects = projectsQuery.data ?? [];

  // Sort issues by most recently updated
  const recentIssues = [...issues]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime()
    )
    .slice(0, 5);

  const projectMap = new Map(
    projects.map((project) => [
      project.id,
      project.name,
    ])
  );

  const isPending =
    issuesQuery.isPending ||
    projectsQuery.isPending;

  const isError =
    issuesQuery.isError ||
    projectsQuery.isError;

  return (
    <Card className="min-w-0">

      <CardHeader className="flex flex-row items-center justify-between gap-4">

        <div className="space-y-2">

          <CardTitle>Recent issues</CardTitle>

          <CardDescription>
            Most recently updated issues.
          </CardDescription>

        </div>

        <Button variant="outline" size="sm" asChild>
          <Link
            to={`/organizations/${organizationId}/issues`}
          >
            View all

            <ArrowRight className="size-4" />
          </Link>
        </Button>

      </CardHeader>

      <CardContent>

        {/* Loading state */}
        {isPending && (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-12 w-full"
              />
            ))}
          </div>
        )}

        {/* Error state */}
        {!isPending && isError && (
          <div className="flex flex-col items-center gap-4 py-10">

            <p className="text-sm text-destructive">
              Failed to load recent issues.
            </p>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                void issuesQuery.refetch();
                void projectsQuery.refetch();
              }}
            >
              <RefreshCw className="size-4" />

              Try again
            </Button>

          </div>
        )}

        {/* Empty state */}
        {!isPending &&
          !isError &&
          recentIssues.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-12">

              <ListTodo className="size-10 text-muted-foreground" />

              <p className="text-sm text-muted-foreground">
                No issues have been created yet.
              </p>

            </div>
          )}

        {/* Recent issues table */}
        {!isPending &&
          !isError &&
          recentIssues.length > 0 && (
            <Table>

              <TableHeader>
                <TableRow>
                  <TableHead>Issue</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Updated</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>

                {recentIssues.map((issue) => (
                  <TableRow key={issue.id}>

                    <TableCell className="max-w-64 truncate font-medium">
                      {issue.title}
                    </TableCell>

                    <TableCell>
                      <Link
                        to={`/organizations/${organizationId}/projects/${issue.projectId}`}
                        className="text-sm text-muted-foreground hover:text-indigo-600 hover:underline"
                      >
                        {projectMap.get(issue.projectId) ??
                          "Unknown project"}
                      </Link>
                    </TableCell>

                    <TableCell>
                      <IssueStatusBadge
                        status={issue.status}
                      />
                    </TableCell>

                    <TableCell>
                      <IssuePriorityBadge
                        priority={issue.priority}
                      />
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(issue.updatedAt)}
                    </TableCell>

                  </TableRow>
                ))}

              </TableBody>

            </Table>
          )}

      </CardContent>

    </Card>
  );
}
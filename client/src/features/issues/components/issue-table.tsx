import {
  Ellipsis,
  Pencil,
  Trash2,
  UserRound,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";

import { IssueStatusBadge } from "./issue-status-badge";

import { IssuePriorityBadge } from "./issue-priority-badge";

import type { Issue } from "../types/issue.types";

import type {
  Project,
} from "@/features/projects/types/project.types";

import type {
  Membership,
} from "@/features/memberships/types/membership.types";

interface IssueTableProps {
  issues: Issue[];
  projects: Project[];
  members: Membership[];
  currentUserId: string;
  isAdmin: boolean;
  onEdit: (issue: Issue) => void;
  onDelete: (issue: Issue) => void;
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "U"
  );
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

export function IssueTable({
  issues,
  projects,
  members,
  currentUserId,
  isAdmin,
  onEdit,
  onDelete,
}: IssueTableProps) {
  // Fast project lookup
  const projectMap = new Map(
    projects.map((project) => [
      project.id,
      project,
    ])
  );

  // Fast developer lookup
  const memberMap = new Map(
    members.map((member) => [
      member.userId,
      member,
    ])
  );

  return (
    <div className="overflow-hidden rounded-xl border">

      <Table>

        {/* Table header */}
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="min-w-56">
              Issue
            </TableHead>

            <TableHead>Project</TableHead>

            <TableHead>Status</TableHead>

            <TableHead>Priority</TableHead>

            <TableHead>Assignee</TableHead>

            <TableHead>Updated</TableHead>

            <TableHead className="w-12">
              <span className="sr-only">
                Actions
              </span>
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>

          {/* Empty state */}
          {issues.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={7}
                className="h-32 text-center text-muted-foreground"
              >
                No issues found.
              </TableCell>
            </TableRow>
          )}

          {/* Issue rows */}
          {issues.map((issue) => {
            const project = projectMap.get(
              issue.projectId
            );

            const assignee = issue.assigneeId
              ? memberMap.get(issue.assigneeId)
              : undefined;

            const canDelete =
              isAdmin ||
              issue.createdBy === currentUserId;

            return (
              <TableRow key={issue.id}>

                {/* Issue title */}
                <TableCell>
                  <button
                    type="button"
                    className="max-w-xs truncate text-left font-medium hover:text-indigo-600 hover:underline"
                    onClick={() => onEdit(issue)}
                    title={issue.title}
                  >
                    {issue.title}
                  </button>
                </TableCell>

                {/* Project name */}
                <TableCell>
                  <span className="text-sm text-muted-foreground">
                    {project?.name ?? "Unknown project"}
                  </span>
                </TableCell>

                {/* Status */}
                <TableCell>
                  <IssueStatusBadge
                    status={issue.status}
                  />
                </TableCell>

                {/* Priority */}
                <TableCell>
                  <IssuePriorityBadge
                    priority={issue.priority}
                  />
                </TableCell>

                {/* Assignee */}
                <TableCell>

                  {assignee?.user ? (
                    <div className="flex items-center gap-2">

                      <Avatar className="size-7">
                        <AvatarFallback className="bg-indigo-500/10 text-xs text-indigo-600 dark:text-indigo-400">
                          {getInitials(assignee.user.name)}
                        </AvatarFallback>
                      </Avatar>

                      <span className="text-sm">
                        {assignee.user.name}
                      </span>

                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-muted-foreground">

                      <UserRound className="size-4" />

                      <span className="text-sm">
                        {issue.assigneeId
                          ? "Unknown developer"
                          : "Unassigned"}
                      </span>

                    </div>
                  )}

                </TableCell>

                {/* Updated date */}
                <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                  {formatDate(issue.updatedAt)}
                </TableCell>

                {/* Actions */}
                <TableCell>

                  <DropdownMenu>

                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Manage ${issue.title}`}
                      >
                        <Ellipsis className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end">

                      <DropdownMenuItem
                        onSelect={() => onEdit(issue)}
                      >
                        <Pencil className="size-4" />
                        Edit issue
                      </DropdownMenuItem>

                      {canDelete && (
                        <>
                          <DropdownMenuSeparator />

                          <DropdownMenuItem
                            variant="destructive"
                            onSelect={() => onDelete(issue)}
                          >
                            <Trash2 className="size-4" />
                            Delete issue
                          </DropdownMenuItem>
                        </>
                      )}

                    </DropdownMenuContent>

                  </DropdownMenu>

                </TableCell>

              </TableRow>
            );
          })}

        </TableBody>

      </Table>
    </div>
  );
}
import {
  Ellipsis,
  Pencil,
  Trash2,
  GripVertical,
  UserRound,
  LoaderCircle,
} from "lucide-react";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";

import {
  IssuePriorityBadge,
} from "./issue-priority-badge";

import { ISSUE_STATUSES } from "../types/issue.types";

import type {
  Issue,
  IssueStatus,
} from "../types/issue.types";

interface IssueCardProps {
  issue: Issue;
  projectName: string;
  assigneeName: string;
  canDelete: boolean;
  isUpdating: boolean;
  disabled: boolean;
  onEdit: (issue: Issue) => void;
  onDelete: (issue: Issue) => void;
  onStatusChange: (
    issueId: string,
    status: IssueStatus
  ) => void;
}

export function IssueCard({
  issue,
  projectName,
  assigneeName,
  canDelete,
  isUpdating,
  disabled,
  onEdit,
  onDelete,
  onStatusChange,
}: IssueCardProps) {
  return (
    <Card
      draggable={!disabled}
      onDragStart={(event) => {
        event.dataTransfer.setData(
          "text/plain",
          issue.id
        );

        event.dataTransfer.effectAllowed = "move";
      }}
      className={`gap-0 py-0 transition-shadow hover:shadow-md ${
        disabled
          ? "cursor-default"
          : "cursor-grab active:cursor-grabbing"
      }`}
    >
      <CardContent className="space-y-4 p-4">

        {/* Card header */}
        <div className="flex items-center justify-between gap-2">

          <div className="flex min-w-0 items-center gap-2">

            <GripVertical className="size-4 shrink-0 text-muted-foreground" />

            <span className="truncate text-xs text-muted-foreground">
              {projectName}
            </span>

          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                disabled={disabled}
                className="size-7"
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

        </div>

        {/* Issue title */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onEdit(issue)}
          className="block w-full break-words text-left text-sm font-semibold hover:text-indigo-600"
        >
          {issue.title}
        </button>

        {/* Issue description */}
        {issue.description && (
          <p className="line-clamp-2 break-words text-xs text-muted-foreground">
            {issue.description}
          </p>
        )}

        {/* Priority */}
        <IssuePriorityBadge
          priority={issue.priority}
        />

        {/* Assigned developer */}
        <div className="flex items-center gap-2">

          <UserRound className="size-4 shrink-0 text-muted-foreground" />

          <span className="truncate text-xs text-muted-foreground">
            {assigneeName}
          </span>

        </div>

        {/* Status dropdown */}
        <div className="flex items-center gap-2 border-t pt-3">

          <select
            value={issue.status}
            disabled={disabled}
            aria-label={`Status of ${issue.title}`}
            className="h-8 w-full rounded-md border bg-background px-2 text-xs"
            onChange={(event) =>
              onStatusChange(
                issue.id,
                event.target.value as IssueStatus
              )
            }
          >
            {ISSUE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status === "in_progress"
                  ? "In Progress"
                  : status.charAt(0).toUpperCase() +
                    status.slice(1)}
              </option>
            ))}
          </select>

          {isUpdating && (
            <LoaderCircle className="size-4 shrink-0 animate-spin" />
          )}

        </div>

      </CardContent>
    </Card>
  );
}
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  ISSUE_STATUSES,
  ISSUE_PRIORITIES,
} from "../types/issue.types";

import type {
  IssueFilters as IssueFiltersType,
  IssueStatus,
  IssuePriority,
} from "../types/issue.types";

import type {
  Project,
} from "@/features/projects/types/project.types";

import type {
  Membership,
} from "@/features/memberships/types/membership.types";

interface IssueFiltersProps {
  filters: IssueFiltersType;
  projects: Project[];
  members: Membership[];
  onChange: (filters: IssueFiltersType) => void;
  hideProjectFilter?: boolean;
}

const selectClassName =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";

export function IssueFilters({
  filters,
  projects,
  members,
  onChange,
  hideProjectFilter = false,
}: IssueFiltersProps) {
  function updateFilter<K extends keyof IssueFiltersType>(
    key: K,
    value: IssueFiltersType[K]
  ) {
    const updated = { ...filters };

    if (value === "" || value === undefined) {
      delete updated[key];
    } else {
      updated[key] = value;
    }

    onChange(updated);
  }

  const hasFilters = Object.keys(filters).length > 0;

  return (
    <div className="space-y-4">

      {/* Search */}
      <div className="flex flex-wrap items-center gap-3">

        <div className="relative w-full max-w-md">

          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder="Search issues..."
            value={filters.search ?? ""}
            maxLength={150}
            onChange={(event) =>
              updateFilter("search", event.target.value)
            }
            className="pl-9"
            aria-label="Search issues"
          />

        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            onClick={() => onChange({})}
          >
            <X className="size-4" />
            Clear filters
          </Button>
        )}

      </div>

      {/* Filters */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

        {/* Project */}
        {!hideProjectFilter && (
          <select
            className={selectClassName}
            value={filters.projectId ?? ""}
            aria-label="Filter by project"
            onChange={(event) =>
              updateFilter("projectId", event.target.value)
            }
          >
            <option value="">All projects</option>

            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        )}

        {/* Status */}
        <select
          className={selectClassName}
          value={filters.status ?? ""}
          aria-label="Filter by status"
          onChange={(event) =>
            updateFilter(
              "status",
              (event.target.value || undefined) as
                | IssueStatus
                | undefined
            )
          }
        >
          <option value="">All statuses</option>

          {ISSUE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status === "in_progress"
                ? "In Progress"
                : status.charAt(0).toUpperCase() +
                  status.slice(1)}
            </option>
          ))}
        </select>

        {/* Priority */}
        <select
          className={selectClassName}
          value={filters.priority ?? ""}
          aria-label="Filter by priority"
          onChange={(event) =>
            updateFilter(
              "priority",
              (event.target.value || undefined) as
                | IssuePriority
                | undefined
            )
          }
        >
          <option value="">All priorities</option>

          {ISSUE_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority.charAt(0).toUpperCase() +
                priority.slice(1)}
            </option>
          ))}
        </select>

        {/* Assignee */}
        <select
          className={selectClassName}
          value={filters.assigneeId ?? ""}
          aria-label="Filter by developer"
          onChange={(event) =>
            updateFilter("assigneeId", event.target.value)
          }
        >
          <option value="">All developers</option>

          <option value="unassigned">
            Unassigned
          </option>

          {members.map((member) => (
            <option
              key={member.id}
              value={member.userId}
            >
              {member.user.name}
            </option>
          ))}
        </select>

      </div>

    </div>
  );
}
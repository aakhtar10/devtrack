import { toast } from "sonner";
import axios from "axios";

import { IssueCard } from "./issue-card";

import { KanbanColumn } from "./kanban-column";

import { useUpdateIssue } from "../hooks/use-issues";

import { ISSUE_STATUSES } from "../types/issue.types";

import type {
  Issue,
  IssueStatus,
} from "../types/issue.types";

import type {
  Project,
} from "@/features/projects/types/project.types";

import type {
  Membership,
} from "@/features/memberships/types/membership.types";

import type { ApiErrorResponse } from "@/types/api.types";

interface KanbanBoardProps {
  organizationId: string;
  issues: Issue[];
  projects: Project[];
  members: Membership[];
  currentUserId: string;
  isAdmin: boolean;
  onEdit: (issue: Issue) => void;
  onDelete: (issue: Issue) => void;
}

export function KanbanBoard({
  organizationId,
  issues,
  projects,
  members,
  currentUserId,
  isAdmin,
  onEdit,
  onDelete,
}: KanbanBoardProps) {
  const updateMutation =
    useUpdateIssue(organizationId);

  const projectMap = new Map(
    projects.map((project) => [
      project.id,
      project,
    ])
  );

  const memberMap = new Map(
    members.map((member) => [
      member.userId,
      member,
    ])
  );

  async function handleStatusChange(
    issueId: string,
    status: IssueStatus
  ) {
    const issue = issues.find(
      (item) => item.id === issueId
    );

    // Ignore unknown issues and unchanged statuses
    if (
      !issue ||
      issue.status === status ||
      updateMutation.isPending
    ) {
      return;
    }

    try {
      await updateMutation.mutateAsync({
        issueId,
        input: {
          status,
        },
      });

      toast.success("Issue status updated");
    } catch (error: unknown) {
      let message = "Failed to update issue status.";

      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        if (!error.response) {
          message = "Unable to connect to the server.";
        } else if (error.response.status < 500) {
          message = error.response.data?.message ?? message;
        }
      }

      toast.error(message);
    }
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-3">

      {ISSUE_STATUSES.map((status) => {
        const columnIssues = issues.filter(
          (issue) => issue.status === status
        );

        return (
          <KanbanColumn
            key={status}
            status={status}
            count={columnIssues.length}
            disabled={updateMutation.isPending}
            onDropIssue={(issueId, nextStatus) =>
              void handleStatusChange(
                issueId,
                nextStatus
              )
            }
          >

            {columnIssues.map((issue) => {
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
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  projectName={
                    project?.name ?? "Unknown project"
                  }
                  assigneeName={
                    assignee?.user?.name ??
                    (issue.assigneeId
                      ? "Unknown developer"
                      : "Unassigned")
                  }
                  canDelete={canDelete}
                  disabled={updateMutation.isPending}
                  isUpdating={
                    updateMutation.isPending &&
                    updateMutation.variables?.issueId ===
                      issue.id
                  }
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onStatusChange={(issueId, nextStatus) =>
                    void handleStatusChange(
                      issueId,
                      nextStatus
                    )
                  }
                />
              );
            })}

          </KanbanColumn>
        );
      })}

    </div>
  );
}
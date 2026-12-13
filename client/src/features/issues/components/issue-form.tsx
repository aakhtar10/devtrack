import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { LoaderCircle } from "lucide-react";
import axios from "axios";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DialogFooter } from "@/components/ui/dialog";

import { useProjects } from "@/features/projects/hooks/use-projects";

import { useMembers } from "@/features/memberships/hooks/use-memberships";

import { createIssueSchema } from "../schemas/issue.schema";

import type {
  CreateIssueFormValues,
} from "../schemas/issue.schema";

import {
  ISSUE_STATUSES,
  ISSUE_PRIORITIES,
} from "../types/issue.types";

import type { Issue } from "../types/issue.types";

import type { ApiErrorResponse } from "@/types/api.types";

interface IssueFormProps {
  organizationId: string;
  issue?: Issue;
  projectId?: string;
  onSubmit: (values: CreateIssueFormValues) => Promise<void>;
  onCancel: () => void;
}

const selectClassName =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

export function IssueForm({
  organizationId,
  issue,
  projectId,
  onSubmit,
  onCancel,
}: IssueFormProps) {
  const projectsQuery = useProjects(organizationId);

  const membersQuery = useMembers(organizationId);

  const projects = projectsQuery.data ?? [];

  const members = membersQuery.data ?? [];

  const isEditing = Boolean(issue);

  const {
    register,
    handleSubmit,
    setError,
    formState: {
      errors,
      isSubmitting,
      isDirty,
    },
  } = useForm<CreateIssueFormValues>({
    resolver: zodResolver(createIssueSchema),

    defaultValues: {
      projectId: issue?.projectId ?? projectId ?? "",
      title: issue?.title ?? "",
      description: issue?.description ?? "",
      status: issue?.status ?? "open",
      priority: issue?.priority ?? "medium",
      assigneeId: issue?.assigneeId ?? null,
    },
  });

  async function handleFormSubmit(
    values: CreateIssueFormValues
  ) {
    try {
      await onSubmit(values);
    } catch (error: unknown) {
      let message = "Failed to save issue.";

      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        if (!error.response) {
          message = "Unable to connect to the server.";
        } else if (error.response.status < 500) {
          message = error.response.data?.message ?? message;
        }
      }

      setError("root", {
        message,
      });
    }
  }

  if (projectsQuery.isPending || membersQuery.isPending) {
    return (
      <div className="flex justify-center py-12">
        <LoaderCircle className="size-6 animate-spin" />
      </div>
    );
  }

  if (projectsQuery.isError || membersQuery.isError) {
    return (
      <div className="space-y-4 py-6 text-center">
        <p className="text-sm text-destructive">
          Failed to load projects or team members.
        </p>

        <Button
          variant="outline"
          onClick={() => {
            void projectsQuery.refetch();
            void membersQuery.refetch();
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="space-y-4 py-6 text-center">
        <p className="text-sm text-muted-foreground">
          An organization admin must create a project
          before issues can be added.
        </p>

        <Button variant="outline" onClick={onCancel}>
          Close
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-5"
      noValidate
    >

      {/* Project */}
      <div className="space-y-2">
        <Label htmlFor="issue-project">
          Project
        </Label>

        {isEditing || projectId ? (
          <>
            <input
              type="hidden"
              {...register("projectId")}
            />

            <Input
              id="issue-project"
              disabled
              value={
                projects.find(
                  (project) =>
                    project.id ===
                    (issue?.projectId ?? projectId)
                )?.name ?? "Selected project"
              }
            />
          </>
        ) : (
          <select
            id="issue-project"
            className={selectClassName}
            disabled={isSubmitting}
            {...register("projectId")}
          >
            <option value="">Select a project</option>

            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        )}

        {errors.projectId && (
          <p className="text-sm text-destructive">
            Please select a valid project.
          </p>
        )}
      </div>

      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="issue-title">
          Issue title
        </Label>

        <Input
          id="issue-title"
          placeholder="e.g. Fix authentication bug"
          disabled={isSubmitting}
          {...register("title")}
        />

        {errors.title && (
          <p className="text-sm text-destructive">
            {errors.title.message}
          </p>
        )}
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="issue-description">
          Description
        </Label>

        <Textarea
          id="issue-description"
          placeholder="Describe the issue..."
          rows={4}
          maxLength={5000}
          disabled={isSubmitting}
          {...register("description")}
        />

        {errors.description && (
          <p className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Status and priority */}
      <div className="grid gap-4 sm:grid-cols-2">

        <div className="space-y-2">
          <Label htmlFor="issue-status">
            Status
          </Label>

          <select
            id="issue-status"
            className={selectClassName}
            disabled={isSubmitting}
            {...register("status")}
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

          {errors.status && (
            <p className="text-sm text-destructive">
              {errors.status.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="issue-priority">
            Priority
          </Label>

          <select
            id="issue-priority"
            className={selectClassName}
            disabled={isSubmitting}
            {...register("priority")}
          >
            {ISSUE_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority.charAt(0).toUpperCase() +
                  priority.slice(1)}
              </option>
            ))}
          </select>

          {errors.priority && (
            <p className="text-sm text-destructive">
              {errors.priority.message}
            </p>
          )}
        </div>

      </div>

      {/* Assignee */}
      <div className="space-y-2">
        <Label htmlFor="issue-assignee">
          Assign developer
        </Label>

        <select
          id="issue-assignee"
          className={selectClassName}
          disabled={isSubmitting}
          {...register("assigneeId", {
            setValueAs: (value) =>
              value === "" ? null : value,
          })}
        >
          <option value="">Unassigned</option>

          {members.map((member) => (
            <option
              key={member.id}
              value={member.userId}
            >
              {member.user.name} ({member.user.email})
            </option>
          ))}
        </select>

        {errors.assigneeId && (
          <p className="text-sm text-destructive">
            {errors.assigneeId.message}
          </p>
        )}
      </div>

      {/* API error */}
      {errors.root && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {errors.root.message}
        </div>
      )}

      {/* Form actions */}
      <DialogFooter>

        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={
            isSubmitting || (isEditing && !isDirty)
          }
          className="bg-indigo-600 text-white hover:bg-indigo-700"
        >
          {isSubmitting && (
            <LoaderCircle className="size-4 animate-spin" />
          )}

          {isSubmitting
            ? "Saving..."
            : isEditing
              ? "Save changes"
              : "Create issue"}
        </Button>

      </DialogFooter>

    </form>
  );
}
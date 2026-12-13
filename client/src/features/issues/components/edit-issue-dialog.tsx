import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { IssueForm } from "./issue-form";

import { useUpdateIssue } from "../hooks/use-issues";

import {
  updateIssueSchema,
} from "../schemas/issue.schema";

import type {
  CreateIssueFormValues,
} from "../schemas/issue.schema";

import type {
  Issue,
  UpdateIssueInput,
} from "../types/issue.types";

interface EditIssueDialogProps {
  organizationId: string;
  issue: Issue;
  onClose: () => void;
}

export function EditIssueDialog({
  organizationId,
  issue,
  onClose,
}: EditIssueDialogProps) {
  const updateMutation = useUpdateIssue(organizationId);

  async function handleUpdate(
    values: CreateIssueFormValues
  ) {
    const payload: UpdateIssueInput = {};

    if (values.title !== issue.title) {
      payload.title = values.title;
    }

    if (values.description !== issue.description) {
      payload.description = values.description;
    }

    if (values.status !== issue.status) {
      payload.status = values.status;
    }

    if (values.priority !== issue.priority) {
      payload.priority = values.priority;
    }

    if (values.assigneeId !== issue.assigneeId) {
      payload.assigneeId = values.assigneeId;
    }

    if (Object.keys(payload).length === 0) {
      toast.info("No changes to save");
      return;
    }

    updateIssueSchema.parse(payload);

    await updateMutation.mutateAsync({
      issueId: issue.id,
      input: payload,
    });

    toast.success("Issue updated successfully");

    onClose();
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !updateMutation.isPending) {
          onClose();
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">

        <DialogHeader>
          <DialogTitle>Edit issue</DialogTitle>

          <DialogDescription>
            Update issue details, priority, status or assignee.
          </DialogDescription>
        </DialogHeader>

        <IssueForm
          key={issue.id}
          organizationId={organizationId}
          issue={issue}
          onSubmit={handleUpdate}
          onCancel={onClose}
        />

      </DialogContent>
    </Dialog>
  );
}
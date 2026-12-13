import { LoaderCircle, Trash2, TriangleAlert } from "lucide-react";

import { toast } from "sonner";
import axios from "axios";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";

import { useDeleteIssue } from "../hooks/use-issues";

import type { Issue } from "../types/issue.types";

import type { ApiErrorResponse } from "@/types/api.types";

interface DeleteIssueDialogProps {
  organizationId: string;
  issue: Issue;
  onClose: () => void;
}

export function DeleteIssueDialog({
  organizationId,
  issue,
  onClose,
}: DeleteIssueDialogProps) {
  const deleteMutation = useDeleteIssue(organizationId);

  async function handleDelete() {
    if (deleteMutation.isPending) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(issue.id);

      toast.success("Issue deleted successfully");

      onClose();
    } catch (error: unknown) {
      let message = "Failed to delete issue.";

      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        if (!error.response) {
          message = "Unable to confirm deletion. Check your connection.";
        } else if (error.response.status === 403) {
          message = "You do not have permission to delete this issue.";
        } else if (error.response.status === 404) {
          message = "Issue not found.";
        } else if (error.response.status < 500) {
          message = error.response.data?.message ?? message;
        }
      }

      toast.error(message);
    }
  }

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && !deleteMutation.isPending) {
          onClose();
        }
      }}
    >
      <AlertDialogContent>

        <AlertDialogHeader>

          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/10">
            <TriangleAlert className="size-6 text-destructive" />
          </div>

          <AlertDialogTitle>
            Delete issue?
          </AlertDialogTitle>

          <AlertDialogDescription>
            You are about to permanently delete this issue.
            This action cannot be undone.
          </AlertDialogDescription>

        </AlertDialogHeader>

        <div className="rounded-lg border bg-muted/50 p-4">
          <p className="break-words text-sm font-medium">
            {issue.title}
          </p>
        </div>

        <AlertDialogFooter>

          <AlertDialogCancel
            disabled={deleteMutation.isPending}
          >
            Cancel
          </AlertDialogCancel>

          <Button
            type="button"
            variant="destructive"
            disabled={deleteMutation.isPending}
            onClick={() => void handleDelete()}
          >
            {deleteMutation.isPending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}

            {deleteMutation.isPending
              ? "Deleting..."
              : "Delete issue"}
          </Button>

        </AlertDialogFooter>

      </AlertDialogContent>
    </AlertDialog>
  );
}
import { useState } from "react";

import {
  TriangleAlert,
  LoaderCircle,
  Trash2,
} from "lucide-react";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useDeleteProject } from "../hooks/use-projects";

import type { Project } from "../types/project.types";

import type { ApiErrorResponse } from "@/types/api.types";

interface DeleteProjectDialogProps {
  project: Project;
  onClose: () => void;
}

export function DeleteProjectDialog({
  project,
  onClose,
}: DeleteProjectDialogProps) {
  const [confirmation, setConfirmation] = useState("");

  const [errorMessage, setErrorMessage] = useState("");

  const deleteMutation = useDeleteProject(
    project.organizationId
  );

  const isConfirmed = confirmation === project.name;

  const isDeleting = deleteMutation.isPending;

  async function handleDelete() {
    if (!isConfirmed || isDeleting) {
      return;
    }

    setErrorMessage("");

    try {
      const result = await deleteMutation.mutateAsync(
        project.id
      );

      toast.success("Project deleted successfully", {
        description: `${result.deletedIssues} associated ${
          result.deletedIssues === 1 ? "issue" : "issues"
        } deleted.`,
      });

      onClose();
    } catch (error: unknown) {
      let message = "Failed to delete project.";

      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        if (!error.response) {
          message = "Unable to confirm deletion. Check your connection and refresh the project list.";
        } else if (error.response.status === 403) {
          message = "Only organization admins can delete projects.";
        } else if (error.response.status === 404) {
          message = "Project not found.";
        } else if (error.response.status < 500) {
          message = error.response.data?.message ?? message;
        }
      }

      setErrorMessage(message);
    }
  }

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && !isDeleting) {
          onClose();
        }
      }}
    >
      <AlertDialogContent className="sm:max-w-md">

        <AlertDialogHeader>

          {/* Warning icon */}
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/10">
            <TriangleAlert className="size-6 text-destructive" />
          </div>

          <AlertDialogTitle>
            Delete project?
          </AlertDialogTitle>

          <AlertDialogDescription>
            You are about to permanently delete{" "}
            <span className="font-semibold text-foreground">
              {project.name}
            </span>
            .
          </AlertDialogDescription>

        </AlertDialogHeader>

        <div className="space-y-5">

          {/* Destructive action warning */}
          <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">

            <p className="text-sm font-medium text-destructive">
              This action cannot be undone.
            </p>

            <p className="mt-1 text-sm text-muted-foreground">
              All issues associated with this project
              will also be permanently deleted.
            </p>

          </div>

          {/* Confirmation field */}
          <div className="space-y-2">

            <Label htmlFor="delete-confirmation">
              Type the project name to confirm
            </Label>

            <p className="break-words rounded-md bg-muted px-3 py-2 font-mono text-sm">
              {project.name}
            </p>

            <Input
              id="delete-confirmation"
              value={confirmation}
              onChange={(event) =>
                setConfirmation(event.target.value)
              }
              placeholder="Enter project name"
              disabled={isDeleting}
              autoComplete="off"
            />

          </div>

          {/* API error */}
          {errorMessage && (
            <div
              role="alert"
              className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {errorMessage}
            </div>
          )}

        </div>

        {/* Dialog actions */}
        <AlertDialogFooter>

          <AlertDialogCancel disabled={isDeleting}>
            Cancel
          </AlertDialogCancel>

          <Button
            type="button"
            variant="destructive"
            disabled={!isConfirmed || isDeleting}
            onClick={() => void handleDelete()}
          >
            {isDeleting ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}

            {isDeleting ? "Deleting..." : "Delete project"}

          </Button>

        </AlertDialogFooter>

      </AlertDialogContent>
    </AlertDialog>
  );
}
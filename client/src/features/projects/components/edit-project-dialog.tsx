import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { LoaderCircle, Save } from "lucide-react";

import { toast } from "sonner";
import axios from "axios";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { useUpdateProject } from "../hooks/use-projects";

import {
  updateProjectSchema,
} from "../schemas/project.schema";

import type {
  UpdateProjectFormValues,
} from "../schemas/project.schema";

import type {
  Project,
  UpdateProjectInput,
} from "../types/project.types";

import type { ApiErrorResponse } from "@/types/api.types";

interface EditProjectDialogProps {
  project: Project;
  onClose: () => void;
}

export function EditProjectDialog({
  project,
  onClose,
}: EditProjectDialogProps) {
  const updateMutation = useUpdateProject(
    project.organizationId,
    project.id
  );

  const {
    register,
    handleSubmit,
    setError,
    formState: {
      errors,
      isSubmitting,
      isDirty,
      dirtyFields,
    },
  } = useForm<UpdateProjectFormValues>({
    resolver: zodResolver(updateProjectSchema),

    defaultValues: {
      name: project.name,
      description: project.description,
    },
  });

  async function onSubmit(
    values: UpdateProjectFormValues
  ) {
    try {
      const payload: UpdateProjectInput = {};

      // Include only modified fields
      if (
        dirtyFields.name &&
        values.name !== undefined
      ) {
        payload.name = values.name;
      }

      if (
        dirtyFields.description &&
        values.description !== undefined
      ) {
        payload.description = values.description;
      }

      if (Object.keys(payload).length === 0) {
        return;
      }

      await updateMutation.mutateAsync(payload);

      toast.success("Project updated successfully");

      onClose();
    } catch (error: unknown) {
      let message = "Failed to update project.";

      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        if (!error.response) {
          message = "Unable to connect to the server.";
        } else if (error.response.status === 403) {
          message = "Only organization admins can update projects.";
        } else if (error.response.status === 404) {
          message = "Project not found.";
        } else if (error.response.status < 500) {
          message = error.response.data?.message ?? message;
        }
      }

      setError("root", {
        message,
      });
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">

        {/* Dialog heading */}
        <DialogHeader>
          <DialogTitle>Edit project</DialogTitle>

          <DialogDescription>
            Update the project name and description.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >

          {/* Project name */}
          <div className="space-y-2">
            <Label htmlFor="edit-project-name">
              Project name
            </Label>

            <Input
              id="edit-project-name"
              placeholder="Enter project name"
              disabled={isSubmitting}
              aria-invalid={!!errors.name}
              aria-describedby={
                errors.name ? "edit-name-error" : undefined
              }
              {...register("name")}
            />

            {errors.name && (
              <p
                id="edit-name-error"
                className="text-sm text-destructive"
              >
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Project description */}
          <div className="space-y-2">
            <Label htmlFor="edit-project-description">
              Description
            </Label>

            <Textarea
              id="edit-project-description"
              placeholder="Describe your project..."
              rows={4}
              maxLength={1000}
              disabled={isSubmitting}
              aria-invalid={!!errors.description}
              aria-describedby={
                errors.description
                  ? "edit-description-error"
                  : undefined
              }
              className="resize-none"
              {...register("description")}
            />

            {errors.description && (
              <p
                id="edit-description-error"
                className="text-sm text-destructive"
              >
                {errors.description.message}
              </p>
            )}
          </div>

          {/* API error */}
          {errors.root && (
            <div
              role="alert"
              className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {errors.root.message}
            </div>
          )}

          {/* Dialog actions */}
          <DialogFooter>

            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={!isDirty || isSubmitting}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {isSubmitting ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}

              {isSubmitting
                ? "Saving..."
                : "Save changes"}
            </Button>

          </DialogFooter>

        </form>

      </DialogContent>
    </Dialog>
  );
}
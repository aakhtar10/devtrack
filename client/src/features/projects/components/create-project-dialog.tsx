import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { useCreateProject } from "../hooks/use-projects";

import {
  createProjectSchema,
} from "../schemas/project.schema";

import type {
  CreateProjectFormValues,
} from "../schemas/project.schema";

import type { ApiErrorResponse } from "@/types/api.types";

interface CreateProjectDialogProps {
  organizationId: string;
}

export function CreateProjectDialog({
  organizationId,
}: CreateProjectDialogProps) {
  const [open, setOpen] = useState(false);

  const createMutation = useCreateProject(organizationId);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateProjectFormValues>({
    resolver: zodResolver(createProjectSchema),

    defaultValues: {
      name: "",
      description: "",
    },
  });

  function handleOpenChange(nextOpen: boolean) {
    if (isSubmitting) {
      return;
    }

    if (!nextOpen) {
      reset();
    }

    setOpen(nextOpen);
  }

  async function onSubmit(
    values: CreateProjectFormValues
  ) {
    try {
      await createMutation.mutateAsync(values);

      toast.success("Project created successfully");

      reset();

      setOpen(false);
    } catch (error: unknown) {
      let message = "Failed to create project.";

      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        if (!error.response) {
          message = "Unable to connect to the server.";
        } else if (error.response.status === 403) {
          message = "Only organization admins can create projects.";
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
    <Dialog open={open} onOpenChange={handleOpenChange}>

      {/* Trigger button */}
      <DialogTrigger asChild>
        <Button className="bg-indigo-600 text-white hover:bg-indigo-700">
          <Plus className="size-4" />
          Create project
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">

        <DialogHeader>
          <DialogTitle>Create project</DialogTitle>

          <DialogDescription>
            Create a new project to organize issues and
            collaborate with your team.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >

          {/* Project name */}
          <div className="space-y-2">
            <Label htmlFor="project-name">
              Project name
            </Label>

            <Input
              id="project-name"
              placeholder="e.g. Backend Development"
              disabled={isSubmitting}
              aria-invalid={!!errors.name}
              aria-describedby={
                errors.name ? "project-name-error" : undefined
              }
              {...register("name")}
            />

            {errors.name && (
              <p
                id="project-name-error"
                className="text-sm text-destructive"
              >
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Project description */}
          <div className="space-y-2">
            <Label htmlFor="project-description">
              Description (optional)
            </Label>

            <Textarea
              id="project-description"
              placeholder="Describe the purpose of this project..."
              rows={4}
              maxLength={1000}
              disabled={isSubmitting}
              aria-invalid={!!errors.description}
              aria-describedby={
                errors.description
                  ? "project-description-error"
                  : undefined
              }
              className="resize-none"
              {...register("description")}
            />

            {errors.description && (
              <p
                id="project-description-error"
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
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {isSubmitting && (
                <LoaderCircle className="size-4 animate-spin" />
              )}

              {isSubmitting
                ? "Creating..."
                : "Create project"}
            </Button>

          </DialogFooter>

        </form>

      </DialogContent>

    </Dialog>
  );
}
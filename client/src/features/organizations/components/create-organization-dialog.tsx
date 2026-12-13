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

import { useCreateOrganization } from "../hooks/use-organizations";

import {
  createOrganizationSchema,
} from "../schemas/organization.schema";

import type {
  CreateOrganizationFormValues,
} from "../schemas/organization.schema";

import type { ApiErrorResponse } from "@/types/api.types";

export function CreateOrganizationDialog() {
  const [open, setOpen] = useState(false);

  const createMutation = useCreateOrganization();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateOrganizationFormValues>({
    resolver: zodResolver(createOrganizationSchema),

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
    values: CreateOrganizationFormValues
  ) {
    try {
      await createMutation.mutateAsync(values);

      toast.success("Organization created successfully");

      reset();

      setOpen(false);
    } catch (error: unknown) {
      let message = "Failed to create organization.";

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

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>

      <DialogTrigger asChild>
        <Button className="bg-indigo-600 text-white hover:bg-indigo-700">
          <Plus className="size-4" />
          Create organization
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">

        <DialogHeader>
          <DialogTitle>Create organization</DialogTitle>

          <DialogDescription>
            Create a shared workspace for your engineering
            team.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          {/* Organization name */}
          <div className="space-y-2">
            <Label htmlFor="organization-name">
              Organization name
            </Label>

            <Input
              id="organization-name"
              placeholder="e.g. Engineering Team"
              disabled={isSubmitting}
              aria-invalid={!!errors.name}
              aria-describedby={
                errors.name ? "organization-name-error" : undefined
              }
              {...register("name")}
            />

            {errors.name && (
              <p
                id="organization-name-error"
                className="text-sm text-destructive"
              >
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="organization-description">
              Description (optional)
            </Label>

            <Textarea
              id="organization-description"
              placeholder="Describe your organization's purpose..."
              rows={4}
              disabled={isSubmitting}
              aria-invalid={!!errors.description}
              aria-describedby={
                errors.description
                  ? "organization-description-error"
                  : undefined
              }
              className="resize-none"
              {...register("description")}
            />

            {errors.description && (
              <p
                id="organization-description-error"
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

          {/* Actions */}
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
                : "Create organization"}
            </Button>
          </DialogFooter>
        </form>

      </DialogContent>
    </Dialog>
  );
}
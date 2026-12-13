import { Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Save } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

import {
  useOrganizationWorkspace,
} from "../hooks/use-organization-workspace";

import {
  useUpdateOrganization,
} from "../hooks/use-organizations";

import {
  updateOrganizationSchema,
} from "../schemas/organization.schema";

import type {
  UpdateOrganizationFormValues,
} from "../schemas/organization.schema";

import type {
  OrganizationListItem,
  UpdateOrganizationInput,
} from "../types/organization.types";

import type { ApiErrorResponse } from "@/types/api.types";

interface OrganizationSettingsFormProps {
  organization: OrganizationListItem;
}

function OrganizationSettingsForm({
  organization,
}: OrganizationSettingsFormProps) {
  const updateMutation = useUpdateOrganization(
    organization.id
  );

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: {
      errors,
      isSubmitting,
      isDirty,
      dirtyFields,
    },
  } = useForm<UpdateOrganizationFormValues>({
    resolver: zodResolver(updateOrganizationSchema),

    defaultValues: {
      name: organization.name,
      description: organization.description,
    },
  });

  async function onSubmit(
    values: UpdateOrganizationFormValues
  ) {
    try {
      const payload: UpdateOrganizationInput = {};

      // Send only modified fields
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

      const updatedOrganization =
        await updateMutation.mutateAsync(payload);

      toast.success("Organization updated successfully");

      reset({
        name: updatedOrganization.name,
        description: updatedOrganization.description,
      });
    } catch (error: unknown) {
      let message = "Failed to update organization.";

      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        if (!error.response) {
          message = "Unable to connect to the server.";
        } else if (error.response.status === 403) {
          message = "You do not have permission to update this organization.";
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
    <Card className="max-w-2xl">

      <CardHeader>
        <CardTitle>General information</CardTitle>

        <CardDescription>
          Manage your organization's name and description.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>

        <CardContent className="space-y-6">

          {/* Organization name */}
          <div className="space-y-2">
            <Label htmlFor="organization-name">
              Organization name
            </Label>

            <Input
              id="organization-name"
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

          {/* Organization description */}
          <div className="space-y-2">
            <Label htmlFor="organization-description">
              Description
            </Label>

            <Textarea
              id="organization-description"
              rows={5}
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

          {/* Request error */}
          {errors.root && (
            <div
              role="alert"
              className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {errors.root.message}
            </div>
          )}

        </CardContent>

        <CardFooter className="mt-6 justify-end gap-2 border-t pt-4">

          <Button
            type="button"
            variant="outline"
            disabled={!isDirty || isSubmitting}
            onClick={() => reset()}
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

            {isSubmitting ? "Saving..." : "Save changes"}
          </Button>

        </CardFooter>

      </form>
    </Card>
  );
}

export function OrganizationSettingsPage() {
  const organization = useOrganizationWorkspace();

  // Admin-only access
  if (organization.role !== "admin") {
    return (
      <Navigate
        to={`/organizations/${organization.id}/dashboard`}
        replace
      />
    );
  }

  return (
    <div className="space-y-8">

      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Organization settings
        </h1>

        <p className="text-sm text-muted-foreground">
          Manage your workspace preferences.
        </p>
      </div>

      <OrganizationSettingsForm
        key={organization.id}
        organization={organization}
      />

    </div>
  );
}
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus, LoaderCircle, Users } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

import { useInviteMember } from "../hooks/use-memberships";

import {
  inviteMemberSchema,
} from "../schemas/membership.schema";

import type {
  InviteMemberFormValues,
} from "../schemas/membership.schema";

import type { ApiErrorResponse } from "@/types/api.types";

interface InviteMemberDialogProps {
  organizationId: string;
}

export function InviteMemberDialog({
  organizationId,
}: InviteMemberDialogProps) {
  const [open, setOpen] = useState(false);

  const inviteMutation = useInviteMember(organizationId);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InviteMemberFormValues>({
    resolver: zodResolver(inviteMemberSchema),

    defaultValues: {
      email: "",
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
    values: InviteMemberFormValues
  ) {
    try {
      await inviteMutation.mutateAsync({
        email: values.email,
      });

      toast.success("Invitation created successfully");

      reset();

      setOpen(false);
    } catch (error: unknown) {
      let message = "Failed to invite developer.";

      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        if (!error.response) {
          message = "Unable to connect to the server.";
        } else if (error.response.status === 403) {
          message = "Only organization admins can invite developers.";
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
          <UserPlus className="size-4" />
          Invite member
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">

        <DialogHeader>
          <DialogTitle>Invite developer</DialogTitle>

          <DialogDescription>
            Invite a registered DevTrack developer to collaborate
            in your organization.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >

          {/* Email field */}
          <div className="space-y-2">
            <Label htmlFor="invite-email">
              Email address
            </Label>

            <Input
              id="invite-email"
              type="email"
              placeholder="developer@example.com"
              autoComplete="email"
              disabled={isSubmitting}
              aria-invalid={!!errors.email}
              aria-describedby={
                errors.email ? "invite-email-error" : undefined
              }
              {...register("email")}
            />

            {errors.email && (
              <p
                id="invite-email-error"
                className="text-sm text-destructive"
              >
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Membership role information */}
          <div className="flex items-start gap-3 rounded-lg border bg-muted/50 p-3">

            <div className="rounded-md bg-background p-2">
              <Users className="size-4 text-muted-foreground" />
            </div>

            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium">
                Organization member
              </p>

              <p className="text-xs text-muted-foreground">
                Can collaborate on projects and issues after
                accepting the invitation.
              </p>
            </div>

            <Badge variant="secondary">
              Member
            </Badge>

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
              {isSubmitting ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <UserPlus className="size-4" />
              )}

              {isSubmitting
                ? "Inviting..."
                : "Send invitation"}
            </Button>

          </DialogFooter>
        </form>

      </DialogContent>
    </Dialog>
  );
}
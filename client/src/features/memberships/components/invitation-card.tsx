import {
  Building2,
  Check,
  X,
  LoaderCircle,
  Mail,
} from "lucide-react";

import { toast } from "sonner";
import axios from "axios";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  useAcceptInvitation,
  useDeclineInvitation,
} from "../hooks/use-memberships";

import type { Invitation } from "../types/membership.types";

import type { ApiErrorResponse } from "@/types/api.types";

interface InvitationCardProps {
  invitation: Invitation;
}

function getErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (!error.response) {
      return "Unable to connect to the server.";
    }

    if (error.response.status < 500) {
      return error.response.data?.message ?? fallback;
    }
  }

  return fallback;
}

export function InvitationCard({
  invitation,
}: InvitationCardProps) {
  const acceptMutation = useAcceptInvitation();

  const declineMutation = useDeclineInvitation();

  const isPending =
    acceptMutation.isPending ||
    declineMutation.isPending;

  async function handleAccept() {
    try {
      await acceptMutation.mutateAsync(invitation.id);

      toast.success(
        `You joined ${invitation.organization.name}`
      );
    } catch (error: unknown) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to accept invitation."
        )
      );
    }
  }

  async function handleDecline() {
    const confirmed = window.confirm(
      `Decline invitation to ${invitation.organization.name}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await declineMutation.mutateAsync(invitation.id);

      toast.success("Invitation declined");
    } catch (error: unknown) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to decline invitation."
        )
      );
    }
  }

  return (
    <Card>

      <CardHeader>
        <div className="flex items-start justify-between gap-4">

          <div className="flex size-12 items-center justify-center rounded-xl bg-indigo-500/10">
            <Building2 className="size-6 text-indigo-600 dark:text-indigo-400" />
          </div>

          <Badge
            variant="outline"
            className="border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400"
          >
            Pending
          </Badge>

        </div>

        <CardTitle className="mt-3 text-lg">
          {invitation.organization.name}
        </CardTitle>

        <CardDescription>
          {invitation.organization.description ||
            "You have been invited to join this organization."}
        </CardDescription>

      </CardHeader>

      <CardContent>
        <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">

          <Mail className="size-4 text-muted-foreground" />

          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium">
              Organization invitation
            </p>

            <p className="text-xs text-muted-foreground">
              Join this developer workspace.
            </p>
          </div>

          <Badge variant="secondary">
            {invitation.role === "admin"
              ? "Admin"
              : "Member"}
          </Badge>

        </div>
      </CardContent>

      <CardFooter className="justify-end gap-2 border-t pt-4">

        <Button
          variant="outline"
          disabled={isPending}
          onClick={() => void handleDecline()}
        >
          {declineMutation.isPending ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <X className="size-4" />
          )}

          Decline
        </Button>

        <Button
          disabled={isPending}
          onClick={() => void handleAccept()}
          className="bg-indigo-600 text-white hover:bg-indigo-700"
        >
          {acceptMutation.isPending ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <Check className="size-4" />
          )}

          Accept invitation
        </Button>

      </CardFooter>

    </Card>
  );
}
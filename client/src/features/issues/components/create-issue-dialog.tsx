import { useState } from "react";

import { Plus } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import { IssueForm } from "./issue-form";

import { useCreateIssue } from "../hooks/use-issues";

import type {
  CreateIssueFormValues,
} from "../schemas/issue.schema";

interface CreateIssueDialogProps {
  organizationId: string;
  projectId?: string;
}

export function CreateIssueDialog({
  organizationId,
  projectId,
}: CreateIssueDialogProps) {
  const [open, setOpen] = useState(false);

  const createMutation = useCreateIssue(organizationId);

  async function handleCreate(
    values: CreateIssueFormValues
  ) {
    await createMutation.mutateAsync(values);

    toast.success("Issue created successfully");

    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!createMutation.isPending) {
          setOpen(nextOpen);
        }
      }}
    >

      <DialogTrigger asChild>
        <Button className="bg-indigo-600 text-white hover:bg-indigo-700">
          <Plus className="size-4" />
          Create issue
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">

        <DialogHeader>
          <DialogTitle>Create issue</DialogTitle>

          <DialogDescription>
            Create an issue and assign it to a developer.
          </DialogDescription>
        </DialogHeader>

        <IssueForm
          organizationId={organizationId}
          {...(projectId ? { projectId } : {})}
          onSubmit={handleCreate}
          onCancel={() => setOpen(false)}
        />

      </DialogContent>

    </Dialog>
  );
}
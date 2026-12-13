import { useState } from "react";

import {
  Link,
  Navigate,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  FolderKanban,
  CalendarDays,
  Clock,
  Pencil,
  AlertCircle,
  RefreshCw,
  Building2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";

import {
  useOrganizationWorkspace,
} from "@/features/organizations/hooks/use-organization-workspace";

import {
  IssuesContent,
} from "@/features/issues/pages/issues-page";

import { useProject } from "../hooks/use-projects";

import {
  EditProjectDialog,
} from "../components/edit-project-dialog";

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

interface ProjectDetailsContentProps {
  projectId: string;
}

function ProjectDetailsContent({
  projectId,
}: ProjectDetailsContentProps) {
  const organization = useOrganizationWorkspace();

  const isAdmin = organization.role === "admin";

  const [isEditing, setIsEditing] = useState(false);

  const {
    data: project,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useProject(organization.id, projectId);

  const projectsUrl =
    `/organizations/${organization.id}/projects`;

  // Loading state
  if (isPending) {
    return (
      <div className="space-y-8">

        <Skeleton className="h-5 w-36" />

        <div className="space-y-4">
          <Skeleton className="size-14 rounded-xl" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>

        <Skeleton className="h-72 w-full" />

      </div>
    );
  }

  // Error state
  if (isError || !project) {
    return (
      <div className="space-y-6">

        <Button variant="outline" asChild>
          <Link to={projectsUrl}>
            <ArrowLeft className="size-4" />
            Back to projects
          </Link>
        </Button>

        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-4 rounded-xl border px-6 py-20 text-center"
        >

          <AlertCircle className="size-10 text-destructive" />

          <h2 className="text-lg font-semibold">
            Unable to load project
          </h2>

          <p className="max-w-sm text-sm text-muted-foreground">
            The project may no longer exist, or you may
            not have permission to access it.
          </p>

          <Button
            variant="outline"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            <RefreshCw
              className={`size-4 ${
                isFetching ? "animate-spin" : ""
              }`}
            />

            Try again
          </Button>

        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Back navigation */}
      <Link
        to={projectsUrl}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />

        Back to projects
      </Link>

      {/* Project header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

        <div className="min-w-0 space-y-4">

          <div className="flex size-14 items-center justify-center rounded-xl bg-indigo-500/10">

            <FolderKanban className="size-7 text-indigo-600 dark:text-indigo-400" />

          </div>

          <div className="space-y-2">

            <h1 className="break-words text-3xl font-semibold tracking-tight">
              {project.name}
            </h1>

            <p className="max-w-2xl whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">
              {project.description ||
                "No description provided."}
            </p>

          </div>
        </div>

        {/* Admin actions */}
        {isAdmin && (
          <Button
            variant="outline"
            onClick={() => setIsEditing(true)}
          >
            <Pencil className="size-4" />

            Edit project
          </Button>
        )}

      </div>

      {/* Project metadata */}
      <div className="grid gap-4 md:grid-cols-3">

        {/* Organization */}
        <Card>

          <CardHeader className="flex flex-row items-center justify-between">

            <CardTitle className="text-sm font-medium text-muted-foreground">
              Organization
            </CardTitle>

            <Building2 className="size-4 text-muted-foreground" />

          </CardHeader>

          <CardContent>
            <p className="break-words font-semibold">
              {organization.name}
            </p>
          </CardContent>

        </Card>

        {/* Created date */}
        <Card>

          <CardHeader className="flex flex-row items-center justify-between">

            <CardTitle className="text-sm font-medium text-muted-foreground">
              Created on
            </CardTitle>

            <CalendarDays className="size-4 text-muted-foreground" />

          </CardHeader>

          <CardContent>
            <p className="font-semibold">
              {formatDate(project.createdAt)}
            </p>
          </CardContent>

        </Card>

        {/* Updated date */}
        <Card>

          <CardHeader className="flex flex-row items-center justify-between">

            <CardTitle className="text-sm font-medium text-muted-foreground">
              Last updated
            </CardTitle>

            <Clock className="size-4 text-muted-foreground" />

          </CardHeader>

          <CardContent>
            <p className="font-semibold">
              {formatDate(project.updatedAt)}
            </p>
          </CardContent>

        </Card>

      </div>

      <Separator />

      {/* Project-specific issue management */}
      <IssuesContent
        key={project.id}
        organizationId={organization.id}
        projectId={project.id}
        isAdmin={isAdmin}
      />

      {/* Edit project dialog */}
      {isAdmin && isEditing && (
        <EditProjectDialog
          key={project.id}
          project={project}
          onClose={() => setIsEditing(false)}
        />
      )}

    </div>
  );
}

export function ProjectDetailsPage() {
  const { projectId } = useParams<{
    projectId: string;
  }>();

  const organization = useOrganizationWorkspace();

  if (!projectId) {
    return (
      <Navigate
        to={`/organizations/${organization.id}/projects`}
        replace
      />
    );
  }

  return (
    <ProjectDetailsContent
      key={`${organization.id}-${projectId}`}
      projectId={projectId}
    />
  );
}
import { useState } from "react";

import {
  Search,
  FolderKanban,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import {
  useOrganizationWorkspace,
} from "@/features/organizations/hooks/use-organization-workspace";

import { useProjects } from "../hooks/use-projects";

import { ProjectCard } from "../components/project-card";

import {
  CreateProjectDialog,
} from "../components/create-project-dialog";

import {
  EditProjectDialog,
} from "../components/edit-project-dialog";

import {
  DeleteProjectDialog,
} from "../components/delete-project-dialog";

import type { Project } from "../types/project.types";

interface ProjectsContentProps {
  organizationId: string;
  isAdmin: boolean;
}

// Loading skeleton
function ProjectSkeleton() {
  return (
    <div className="space-y-5 rounded-xl border p-6">
      <div className="flex items-center justify-between">
        <Skeleton className="size-12 rounded-xl" />
        <Skeleton className="size-6" />
      </div>

      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-4 w-1/2" />

      <div className="border-t pt-4">
        <Skeleton className="h-5 w-32" />
      </div>
    </div>
  );
}

function ProjectsContent({
  organizationId,
  isAdmin,
}: ProjectsContentProps) {
  const [search, setSearch] = useState("");

  const [editingProject, setEditingProject] =
    useState<Project | null>(null);

  const [deletingProject, setDeletingProject] =
    useState<Project | null>(null);

  const {
    data: projects,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useProjects(organizationId);

  // Search projects by name or description
  const searchTerm = search.trim().toLowerCase();

  const filteredProjects = (projects ?? []).filter(
    (project) =>
      project.name.toLowerCase().includes(searchTerm) ||
      project.description
        .toLowerCase()
        .includes(searchTerm)
  );

  return (
    <div className="space-y-8">

      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="space-y-2">

          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight">
              Projects
            </h1>

            {projects && (
              <Badge variant="secondary">
                {projects.length}
              </Badge>
            )}
          </div>

          <p className="text-sm text-muted-foreground">
            Organize your team's projects and track their issues.
          </p>

        </div>

        {/* Admin-only project creation */}
        {isAdmin && (
          <CreateProjectDialog
            organizationId={organizationId}
          />
        )}

      </div>

      {/* Search and refresh */}
      <div className="flex items-center gap-3">

        <div className="relative w-full max-w-md">

          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder="Search projects..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            className="pl-9"
            aria-label="Search projects"
          />

        </div>

        <Button
          variant="outline"
          size="icon"
          disabled={isFetching}
          onClick={() => void refetch()}
          aria-label="Refresh projects"
        >
          <RefreshCw
            className={`size-4 ${
              isFetching ? "animate-spin" : ""
            }`}
          />
        </Button>

      </div>

      {/* Loading state */}
      {isPending && (
        <div
          className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
          aria-busy="true"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <ProjectSkeleton key={index} />
          ))}
        </div>
      )}

      {/* Error state */}
      {isError && !projects && (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-xl border border-destructive/20 px-6 py-16 text-center"
        >

          <div className="rounded-full bg-destructive/10 p-3">
            <AlertCircle className="size-6 text-destructive" />
          </div>

          <div className="space-y-2">
            <h2 className="font-semibold">
              Failed to load projects
            </h2>

            <p className="text-sm text-muted-foreground">
              Something went wrong while fetching projects.
            </p>
          </div>

          <Button
            variant="outline"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            <RefreshCw className="size-4" />
            Try again
          </Button>

        </div>
      )}

      {/* Empty state */}
      {projects && projects.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-20 text-center">

          <div className="mb-5 rounded-2xl bg-muted p-5">
            <FolderKanban className="size-8 text-muted-foreground" />
          </div>

          <h2 className="text-lg font-semibold">
            No projects yet
          </h2>

          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            {isAdmin
              ? "Create your first project to start tracking issues and collaborating with your team."
              : "Projects created by your organization admin will appear here."}
          </p>

        </div>
      )}

      {/* No search results */}
      {projects &&
        projects.length > 0 &&
        filteredProjects.length === 0 && (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed py-16 text-center">

            <Search className="size-8 text-muted-foreground" />

            <div className="space-y-2">
              <h2 className="font-semibold">
                No matching projects
              </h2>

              <p className="text-sm text-muted-foreground">
                Try a different search term.
              </p>
            </div>

            <Button
              variant="outline"
              onClick={() => setSearch("")}
            >
              Clear search
            </Button>

          </div>
        )}

      {/* Project cards */}
      {filteredProjects.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isAdmin={isAdmin}
              onEdit={setEditingProject}
              onDelete={setDeletingProject}
            />
          ))}

        </div>
      )}

      {/* Edit project dialog */}
      {isAdmin && editingProject && (
        <EditProjectDialog
          key={editingProject.id}
          project={editingProject}
          onClose={() => setEditingProject(null)}
        />
      )}

      {/* Delete project dialog */}
      {isAdmin && deletingProject && (
        <DeleteProjectDialog
          key={deletingProject.id}
          project={deletingProject}
          onClose={() => setDeletingProject(null)}
        />
      )}

    </div>
  );
}

export function ProjectsPage() {
  const organization = useOrganizationWorkspace();

  return (
    <ProjectsContent
      key={organization.id}
      organizationId={organization.id}
      isAdmin={organization.role === "admin"}
    />
  );
}
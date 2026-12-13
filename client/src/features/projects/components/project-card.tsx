import { Link } from "react-router-dom";

import {
  FolderKanban,
  Ellipsis,
  Pencil,
  Trash2,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";

import type { Project } from "../types/project.types";

interface ProjectCardProps {
  project: Project;
  isAdmin: boolean;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function ProjectCard({
  project,
  isAdmin,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  const projectUrl =
    `/organizations/${project.organizationId}/projects/${project.id}`;

  return (
    <Card className="flex h-full flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-md">

      {/* Card header */}
      <CardHeader>

        <div className="flex items-center justify-between">

          {/* Project icon */}
          <div className="flex size-12 items-center justify-center rounded-xl bg-indigo-500/10">
            <FolderKanban className="size-6 text-indigo-600 dark:text-indigo-400" />
          </div>

          {/* Admin actions */}
          {isAdmin && (
            <DropdownMenu>

              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Manage ${project.name}`}
                >
                  <Ellipsis className="size-5" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">

                <DropdownMenuItem
                  onSelect={() => onEdit(project)}
                >
                  <Pencil className="size-4" />
                  Edit project
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => onDelete(project)}
                >
                  <Trash2 className="size-4" />
                  Delete project
                </DropdownMenuItem>

              </DropdownMenuContent>

            </DropdownMenu>
          )}

        </div>

      </CardHeader>

      {/* Project information */}
      <CardContent className="flex-1 space-y-3">

        <CardTitle className="truncate text-lg">
          <Link
            to={projectUrl}
            className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            {project.name}
          </Link>
        </CardTitle>

        <CardDescription className="line-clamp-2 min-h-10">
          {project.description || "No description provided."}
        </CardDescription>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">

          <CalendarDays className="size-3.5" />

          <span>
            Created {formatDate(project.createdAt)}
          </span>

        </div>

      </CardContent>

      {/* Card footer */}
      <CardFooter className="border-t pt-4">

        <Button
          variant="ghost"
          className="w-full justify-between px-0 hover:bg-transparent hover:text-indigo-600"
          asChild
        >
          <Link to={projectUrl}>

            View project

            <ArrowUpRight className="size-4" />

          </Link>
        </Button>

      </CardFooter>

    </Card>
  );
}
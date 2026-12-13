import { useState } from "react";

import type { ReactNode } from "react";

import {
  Circle,
  CircleDashed,
  CircleCheck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { cn } from "@/lib/utils";

import type { IssueStatus } from "../types/issue.types";

interface KanbanColumnProps {
  status: IssueStatus;
  count: number;
  children: ReactNode;
  disabled: boolean;
  onDropIssue: (
    issueId: string,
    status: IssueStatus
  ) => void;
}

const columnConfig = {
  open: {
    title: "Open",
    icon: Circle,
    color: "text-zinc-500",
    border: "border-t-zinc-400",
  },

  in_progress: {
    title: "In Progress",
    icon: CircleDashed,
    color: "text-blue-500",
    border: "border-t-blue-500",
  },

  done: {
    title: "Done",
    icon: CircleCheck,
    color: "text-emerald-500",
    border: "border-t-emerald-500",
  },
};

export function KanbanColumn({
  status,
  count,
  children,
  disabled,
  onDropIssue,
}: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const config = columnConfig[status];

  const Icon = config.icon;

  return (
    <section
      aria-label={config.title}
      onDragOver={(event) => {
        if (disabled) {
          return;
        }

        event.preventDefault();

        event.dataTransfer.dropEffect = "move";

        setIsDragOver(true);
      }}
      onDragLeave={(event) => {
        const nextTarget = event.relatedTarget;

        if (
          nextTarget instanceof Node &&
          event.currentTarget.contains(nextTarget)
        ) {
          return;
        }

        setIsDragOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();

        setIsDragOver(false);

        if (disabled) {
          return;
        }

        const issueId =
          event.dataTransfer.getData("text/plain");

        if (issueId) {
          onDropIssue(issueId, status);
        }
      }}
      className={cn(
        "min-h-96 min-w-0 rounded-xl border border-t-4 bg-muted/40 p-4 transition-colors",
        config.border,
        isDragOver &&
          "bg-indigo-500/10 ring-2 ring-indigo-500/40"
      )}
    >

      {/* Column header */}
      <div className="mb-5 flex items-center justify-between">

        <div className="flex items-center gap-2">

          <Icon
            className={cn("size-4", config.color)}
          />

          <h2 className="text-sm font-semibold">
            {config.title}
          </h2>

        </div>

        <Badge variant="secondary">
          {count}
        </Badge>

      </div>

      {/* Issues */}
      <div className="space-y-3">
        {children}
      </div>

      {/* Empty column */}
      {count === 0 && (
        <div className="flex min-h-32 items-center justify-center rounded-lg border border-dashed p-4">
          <p className="text-center text-sm text-muted-foreground">
            Drop an issue here
          </p>
        </div>
      )}

    </section>
  );
}
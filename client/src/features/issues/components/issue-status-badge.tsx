import {
  Circle,
  CircleDashed,
  CircleCheck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { cn } from "@/lib/utils";

import type { IssueStatus } from "../types/issue.types";

interface IssueStatusBadgeProps {
  status: IssueStatus;
  className?: string;
}

const statusConfig = {
  open: {
    label: "Open",
    icon: Circle,
    className:
      "border-zinc-500/20 bg-zinc-500/10 text-zinc-600 dark:text-zinc-400",
  },

  in_progress: {
    label: "In Progress",
    icon: CircleDashed,
    className:
      "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },

  done: {
    label: "Done",
    icon: CircleCheck,
    className:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
} satisfies Record<
  IssueStatus,
  {
    label: string;
    icon: typeof Circle;
    className: string;
  }
>;

export function IssueStatusBadge({
  status,
  className,
}: IssueStatusBadgeProps) {
  const config = statusConfig[status];

  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap font-medium",
        config.className,
        className
      )}
    >
      <Icon className="size-3.5" />

      {config.label}
    </Badge>
  );
}
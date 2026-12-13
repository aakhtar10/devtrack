import {
  ArrowDown,
  Minus,
  ArrowUp,
  ChevronsUp,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { cn } from "@/lib/utils";

import type { IssuePriority } from "../types/issue.types";

interface IssuePriorityBadgeProps {
  priority: IssuePriority;
  className?: string;
}

const priorityConfig = {
  low: {
    label: "Low",
    icon: ArrowDown,
    className:
      "border-zinc-500/20 bg-zinc-500/10 text-zinc-600 dark:text-zinc-400",
  },

  medium: {
    label: "Medium",
    icon: Minus,
    className:
      "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },

  high: {
    label: "High",
    icon: ArrowUp,
    className:
      "border-orange-500/20 bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },

  urgent: {
    label: "Urgent",
    icon: ChevronsUp,
    className:
      "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400",
  },
} satisfies Record<
  IssuePriority,
  {
    label: string;
    icon: typeof ArrowDown;
    className: string;
  }
>;

export function IssuePriorityBadge({
  priority,
  className,
}: IssuePriorityBadgeProps) {
  const config = priorityConfig[priority];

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
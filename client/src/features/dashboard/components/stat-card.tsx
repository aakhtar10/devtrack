import type { LucideIcon } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Skeleton } from "@/components/ui/skeleton";

import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  description: string;
  iconClassName?: string;
  isLoading?: boolean;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  description,
  iconClassName,
  isLoading = false,
}: StatCardProps) {
  return (
    <Card className="gap-4 transition-shadow duration-200 hover:shadow-md">

      {/* Card header */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0">

        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>

        <div
          className={cn(
            "flex size-10 items-center justify-center rounded-xl",
            iconClassName
          )}
        >
          <Icon className="size-5" />
        </div>

      </CardHeader>

      {/* Statistics */}
      <CardContent className="space-y-2">

        {isLoading ? (
          <Skeleton className="h-9 w-20" />
        ) : (
          <p className="text-3xl font-bold tracking-tight tabular-nums">
            {value.toLocaleString()}
          </p>
        )}

        <p className="text-xs text-muted-foreground">
          {description}
        </p>

      </CardContent>

    </Card>
  );
}
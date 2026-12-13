import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";

import { Progress } from "@/components/ui/progress";

import {
  Circle,
  CircleDashed,
  CircleCheck,
} from "lucide-react";

import type {
  DashboardStats,
} from "../types/dashboard.types";

interface CompletionOverviewProps {
  stats: DashboardStats;
}

export function CompletionOverview({
  stats,
}: CompletionOverviewProps) {
  const completionRate =
    stats.totalIssues === 0
      ? 0
      : Math.round(
          (stats.completedIssues / stats.totalIssues) * 100
        );

  const remainingIssues =
    stats.totalIssues - stats.completedIssues;

  const statusItems = [
    {
      label: "Open",
      value: stats.openIssues,
      icon: Circle,
      color: "text-amber-500",
    },
    {
      label: "In Progress",
      value: stats.inProgressIssues,
      icon: CircleDashed,
      color: "text-blue-500",
    },
    {
      label: "Completed",
      value: stats.completedIssues,
      icon: CircleCheck,
      color: "text-emerald-500",
    },
  ];

  return (
    <Card>

      <CardHeader>

        <CardTitle>Completion overview</CardTitle>

        <CardDescription>
          Overall issue completion across all projects.
        </CardDescription>

      </CardHeader>

      <CardContent className="space-y-6">

        {/* Completion percentage */}
        <div className="space-y-3">

          <div className="flex items-end justify-between">

            <span className="text-4xl font-bold tracking-tight">
              {completionRate}%
            </span>

            <span className="text-sm text-muted-foreground">
              {stats.completedIssues} of {stats.totalIssues} completed
            </span>

          </div>

          <Progress
            value={completionRate}
            aria-label="Issue completion percentage"
            className="h-3 [&>div]:bg-emerald-500"
          />

          <p className="text-sm text-muted-foreground">
            {remainingIssues} remaining issues
          </p>

        </div>

        {/* Status breakdown */}
        <div className="divide-y">

          {statusItems.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between py-4"
            >

              <div className="flex items-center gap-3">

                <item.icon
                  className={`size-5 ${item.color}`}
                />

                <span className="text-sm font-medium">
                  {item.label}
                </span>

              </div>

              <span className="text-lg font-semibold tabular-nums">
                {item.value}
              </span>

            </div>
          ))}

        </div>

      </CardContent>

    </Card>
  );
}
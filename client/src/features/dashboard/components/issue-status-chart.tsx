import {
  PieChart,
  Pie,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import { ChartPie } from "lucide-react";

import type {
  DashboardStats,
} from "../types/dashboard.types";

interface IssueStatusChartProps {
  stats: DashboardStats;
}

export function IssueStatusChart({
  stats,
}: IssueStatusChartProps) {
  const chartData = [
    {
      name: "Open",
      value: stats.openIssues,
      fill: "#f59e0b",
    },
    {
      name: "In Progress",
      value: stats.inProgressIssues,
      fill: "#3b82f6",
    },
    {
      name: "Completed",
      value: stats.completedIssues,
      fill: "#10b981",
    },
  ];

  return (
    <Card className="min-w-0">

      <CardHeader>

        <CardTitle>Issue distribution</CardTitle>

        <CardDescription>
          Issues grouped by their current status.
        </CardDescription>

      </CardHeader>

      <CardContent>

        {stats.totalIssues === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3">

            <ChartPie className="size-10 text-muted-foreground" />

            <p className="text-sm text-muted-foreground">
              No issues to display.
            </p>

          </div>
        ) : (
          <>
            {/* Donut chart */}
            <div className="relative h-64 w-full">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="65%"
                    outerRadius="90%"
                    paddingAngle={3}
                    stroke="none"
                  />

                  <Tooltip />

                </PieChart>

              </ResponsiveContainer>

              {/* Center label */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

                <span className="text-3xl font-bold">
                  {stats.totalIssues}
                </span>

                <span className="text-xs text-muted-foreground">
                  Total issues
                </span>

              </div>

            </div>

            {/* Legend */}
            <div className="mt-4 flex flex-wrap justify-center gap-5">

              {chartData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center gap-2"
                >

                  <span
                    className="size-3 rounded-full"
                    style={{
                      backgroundColor: item.fill,
                    }}
                  />

                  <span className="text-sm text-muted-foreground">
                    {item.name}
                  </span>

                  <span className="text-sm font-semibold">
                    {item.value}
                  </span>

                </div>
              ))}

            </div>
          </>
        )}

      </CardContent>

    </Card>
  );
}
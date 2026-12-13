import {
  FolderKanban,
  Users,
  ListTodo,
  Circle,
  CircleDashed,
  CircleCheck,
} from "lucide-react";

import { StatCard } from "./stat-card";

import type {
  DashboardStats,
} from "../types/dashboard.types";

interface DashboardStatsProps {
  stats: DashboardStats | undefined;
  isLoading?: boolean;
}

export function DashboardStatsCards({
  stats,
  isLoading = false,
}: DashboardStatsProps) {
  const cards = [
    {
      title: "Total Projects",
      value: stats?.totalProjects ?? 0,
      icon: FolderKanban,
      description: "Projects in this organization",
      iconClassName:
        "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    },

    {
      title: "Team Members",
      value: stats?.totalMembers ?? 0,
      icon: Users,
      description: "Active organization members",
      iconClassName:
        "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    },

    {
      title: "Total Issues",
      value: stats?.totalIssues ?? 0,
      icon: ListTodo,
      description: "Issues across all projects",
      iconClassName:
        "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    },

    {
      title: "Open Issues",
      value: stats?.openIssues ?? 0,
      icon: Circle,
      description: "Issues awaiting progress",
      iconClassName:
        "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },

    {
      title: "In Progress",
      value: stats?.inProgressIssues ?? 0,
      icon: CircleDashed,
      description: "Issues currently being worked on",
      iconClassName:
        "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },

    {
      title: "Completed",
      value: stats?.completedIssues ?? 0,
      icon: CircleCheck,
      description: "Issues marked as done",
      iconClassName:
        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

      {cards.map((card) => (
        <StatCard
          key={card.title}
          title={card.title}
          value={card.value}
          icon={card.icon}
          description={card.description}
          iconClassName={card.iconClassName}
          isLoading={isLoading}
        />
      ))}

    </div>
  );
}
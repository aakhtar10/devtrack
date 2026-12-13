import { Link } from "react-router-dom";
import { ArrowUpRight, ShieldCheck, UserRound } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import type {
  OrganizationListItem,
} from "../types/organization.types";

interface OrganizationCardProps {
  organization: OrganizationListItem;
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "O"
  );
}

export function OrganizationCard({
  organization,
}: OrganizationCardProps) {
  const isAdmin = organization.role === "admin";

  return (
    <Link
      to={`/organizations/${organization.id}/dashboard`}
      aria-label={`Open ${organization.name} workspace`}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="h-full transition-all hover:-translate-y-0.5 hover:border-indigo-500/50 hover:shadow-md">

        <CardHeader>
          <div className="flex items-center justify-between">

            {/* Organization avatar */}
            <div className="flex size-12 items-center justify-center rounded-xl bg-indigo-500/10 text-lg font-semibold text-indigo-600 dark:text-indigo-400">
              {getInitials(organization.name)}
            </div>

            {/* Navigation indicator */}
            <ArrowUpRight className="size-4 text-muted-foreground transition-colors group-hover:text-indigo-500" />
          </div>
        </CardHeader>

        <CardContent className="flex-1 space-y-2">
          <CardTitle className="truncate text-lg">
            {organization.name}
          </CardTitle>

          <CardDescription className="min-h-10 line-clamp-2">
            {organization.description || "No description"}
          </CardDescription>
        </CardContent>

        <CardFooter className="border-t pt-4">
          <Badge variant={isAdmin ? "secondary" : "outline"}>
            {isAdmin ? (
              <ShieldCheck className="size-3.5" />
            ) : (
              <UserRound className="size-3.5" />
            )}

            {isAdmin ? "Admin" : "Member"}
          </Badge>
        </CardFooter>

      </Card>
    </Link>
  );
}
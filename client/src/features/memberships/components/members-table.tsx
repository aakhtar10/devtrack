import { ShieldCheck, UserRound } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";

import { Badge } from "@/components/ui/badge";

import type { Membership } from "../types/membership.types";

interface MembersTableProps {
  members: Membership[];
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "U"
  );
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

export function MembersTable({
  members,
}: MembersTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border">

      <Table>

        {/* Table headings */}
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead>Developer</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Member since</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>

          {/* Empty state */}
          {members.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={4}
                className="h-32 text-center text-muted-foreground"
              >
                No members found.
              </TableCell>
            </TableRow>
          )}

          {/* Member rows */}
          {members.map((member) => {
            const isAdmin = member.role === "admin";

            const isActive = member.status === "active";

            const name = member.user?.name ?? "Unknown developer";

            const email = member.user?.email ?? "—";

            return (
              <TableRow key={member.id}>

                {/* Developer */}
                <TableCell>
                  <div className="flex items-center gap-3">

                    <Avatar className="size-9">
                      <AvatarFallback className="bg-indigo-500/10 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                        {getInitials(name)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="space-y-1">
                      <p className="font-medium">
                        {name}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {email}
                      </p>
                    </div>

                  </div>
                </TableCell>

                {/* Role */}
                <TableCell>
                  <Badge
                    variant={
                      isAdmin ? "secondary" : "outline"
                    }
                  >
                    {isAdmin ? (
                      <ShieldCheck className="size-3.5" />
                    ) : (
                      <UserRound className="size-3.5" />
                    )}

                    {isAdmin ? "Admin" : "Member"}
                  </Badge>
                </TableCell>

                {/* Status */}
                <TableCell>
                  <Badge
                    variant="outline"
                    className={
                      isActive
                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    }
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        isActive
                          ? "bg-emerald-500"
                          : "bg-amber-500"
                      }`}
                    />

                    {isActive ? "Active" : "Pending"}
                  </Badge>
                </TableCell>

                {/* Membership creation date */}
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {formatDate(member.createdAt)}
                </TableCell>

              </TableRow>
            );
          })}

        </TableBody>
      </Table>

    </div>
  );
}
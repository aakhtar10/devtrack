import {
  Link,
  NavLink,
  Outlet,
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  Layers,
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Users,
  Settings,
  LogOut,
  LoaderCircle,
  ArrowLeft,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { useAuth } from "@/features/auth/hooks/use-auth";

import {
  useOrganizations,
} from "@/features/organizations/hooks/use-organizations";

const navigationItems = [
  {
    label: "Dashboard",
    path: "dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Projects",
    path: "projects",
    icon: FolderKanban,
  },
  {
    label: "Issues",
    path: "issues",
    icon: ListTodo,
  },
  {
    label: "Team",
    path: "team",
    icon: Users,
  },
  {
    label: "Settings",
    path: "settings",
    icon: Settings,
    adminOnly: true,
  },
];

export function DashboardLayout() {
  const { orgId } = useParams<{ orgId: string }>();

  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const {
    data: organizations,
    isPending,
    isError,
    refetch,
  } = useOrganizations();

  // Loading state
  if (isPending) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">
          Failed to load workspace.
        </p>

        <Button
          variant="outline"
          onClick={() => void refetch()}
        >
          Try again
        </Button>
      </div>
    );
  }

  // Find the selected organization
  const organization = organizations?.find(
    (item) => item.id === orgId
  );

  if (!organization) {
    return <Navigate to="/organizations" replace />;
  }

  const basePath = `/organizations/${organization.id}`;

  return (
    <div className="min-h-svh bg-background md:grid md:grid-cols-[240px_minmax(0,1fr)]">

      {/* Sidebar */}
      <aside className="flex flex-col gap-6 border-b bg-card p-4 md:min-h-svh md:border-b-0 md:border-r">

        {/* Logo */}
        <Link
          to="/organizations"
          className="flex items-center gap-3 px-2"
        >
          <div className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Layers className="size-5" />
          </div>

          <span className="text-lg font-semibold">
            DevTrack
          </span>
        </Link>

        {/* Organization switcher */}
        <div className="space-y-2">
          <label
            htmlFor="organization-switcher"
            className="px-1 text-xs font-medium text-muted-foreground"
          >
            Workspace
          </label>

          <select
            id="organization-switcher"
            value={organization.id}
            onChange={(event) => {
              navigate(
                `/organizations/${event.target.value}/dashboard`
              );
            }}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          >
            {organizations?.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <Badge variant="secondary">
            {organization.role === "admin"
              ? "Admin"
              : "Member"}
          </Badge>
        </div>

        {/* Workspace navigation */}
        <nav className="flex flex-wrap gap-1 md:flex-col">
          {navigationItems
            .filter(
              (item) =>
                !item.adminOnly ||
                organization.role === "admin"
            )
            .map((item) => (
              <NavLink
                key={item.path}
                to={`${basePath}/${item.path}`}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`
                }
              >
                <item.icon className="size-4" />

                {item.label}
              </NavLink>
            ))}
        </nav>

        {/* Sidebar footer */}
        <div className="mt-auto space-y-4">

          <Link
            to="/organizations"
            className="flex items-center gap-2 px-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            All organizations
          </Link>

          <div className="flex items-center justify-between border-t pt-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {user?.name}
              </p>

              <p className="truncate text-xs text-muted-foreground">
                {user?.email}
              </p>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              aria-label="Logout"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main workspace */}
      <div className="min-w-0">

        <header className="flex h-16 items-center border-b px-6">
          <span className="text-sm font-medium">
            {organization.name}
          </span>
        </header>

        <main className="p-6">
          <Outlet context={organization} />
        </main>

      </div>
    </div>
  );
}
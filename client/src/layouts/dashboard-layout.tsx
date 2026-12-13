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
    <div className="flex h-dvh flex-col overflow-hidden bg-background md:grid md:grid-cols-[240px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">

      {/* Fixed Sidebar */}
      <aside className="flex max-h-[45dvh] shrink-0 flex-col overflow-y-auto border-b bg-card md:h-full md:max-h-none md:min-h-0 md:overflow-hidden md:border-b-0 md:border-r">

        {/* Logo */}
        <div className="shrink-0 p-4">
          <Link
            to="/organizations"
            className="flex items-center gap-3 px-2"
          >
            <div className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Layers className="size-5" />
            </div>

            <span className="text-lg font-semibold tracking-tight">
              DevTrack
            </span>
          </Link>
        </div>

        {/* Scrollable sidebar navigation */}
        <div className="shrink-0 space-y-6 px-4 py-2 md:min-h-0 md:flex-1 md:shrink md:overflow-y-auto">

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
              className="w-full cursor-pointer rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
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
                  <item.icon className="size-4 shrink-0" />

                  {item.label}
                </NavLink>
              ))}
          </nav>
        </div>

        {/* Fixed sidebar footer */}
        <div className="mt-auto shrink-0 space-y-4 bg-card p-4">

          <Link
            to="/organizations"
            className="flex items-center gap-2 px-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            All organizations
          </Link>

          {/* User profile */}
          <div className="flex items-center justify-between gap-2 border-t pt-4">

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {user?.name}
              </p>

              <p className="truncate text-xs text-muted-foreground">
                {user?.email}
              </p>
            </div>

            {/* Logout */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => void logout()}
              aria-label="Logout"
              title="Logout"
              className="shrink-0 text-muted-foreground hover:bg-red-500/10 hover:text-red-500"
            >
              <LogOut className="size-4" />
            </Button>

          </div>
        </div>
      </aside>

      {/* Main workspace */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">

        {/* Fixed header */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b bg-background px-4 md:px-6">

          <span className="truncate text-sm font-medium">
            {organization.name}
          </span>

        </header>

        {/* Scrollable children */}
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain p-4 md:p-6">
          <Outlet context={organization} />
        </main>

      </div>
    </div>
  );
}
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

import { ProtectedRoute } from "./guards/protected-route";
import { GuestRoute } from "./guards/guest-route";

import { AuthLayout } from "@/layouts/auth-layout";

import { LoginPage } from "@/features/auth/pages/login-page";
import { RegisterPage } from "@/features/auth/pages/register-page";
import {
  OrganizationsPage,
} from "@/features/organizations/pages/organizations-page";
import {
  OrganizationSettingsPage,
} from "@/features/organizations/pages/organization-settings-page";

import { useAuth } from "@/features/auth/hooks/use-auth";

import { Button } from "@/components/ui/button";
import {
  DashboardLayout,
} from "@/layouts/dashboard-layout";

import {
  useOrganizationWorkspace,
} from "@/features/organizations/hooks/use-organization-workspace";

function WorkspacePlaceholder({
  title,
}: {
  title: string;
}) {
  const organization = useOrganizationWorkspace();

  return (
    <div className="space-y-2">
      <h1 className="text-3xl font-semibold tracking-tight">
        {title}
      </h1>

      <p className="text-muted-foreground">
        {title} for {organization.name}.
      </p>
    </div>
  );
}

function NotFoundPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4">
      <h1 className="text-6xl font-bold">404</h1>

      <p className="text-muted-foreground">
        The requested page could not be found.
      </p>

      <Link
        to="/"
        className="text-sm font-medium text-indigo-600 hover:underline"
      >
        Return home
      </Link>
    </main>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Default route */}
        <Route
          path="/"
          element={<Navigate to="/organizations" replace />}
        />

        {/* Guest routes */}
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/register"
              element={<RegisterPage />}
            />
          </Route>
        </Route>

        {/* Protected routes */}
     <Route element={<ProtectedRoute />}>
  <Route
    path="/organizations"
    element={<OrganizationsPage />}
  />

  <Route
    path="/organizations/:orgId"
    element={<DashboardLayout />}
  >
    <Route
      index
      element={<Navigate to="dashboard" replace />}
    />

    <Route
      path="dashboard"
      element={<WorkspacePlaceholder title="Dashboard" />}
    />

    <Route
      path="projects"
      element={<WorkspacePlaceholder title="Projects" />}
    />

    <Route
      path="issues"
      element={<WorkspacePlaceholder title="Issues" />}
    />

    <Route
      path="team"
      element={<WorkspacePlaceholder title="Team" />}
    />

             <Route
  path="settings"
  element={<OrganizationSettingsPage />}
/>
  </Route>
</Route>


        {/* Fallback route */}
        <Route path="*" element={<NotFoundPage />} />

      </Routes>
    </BrowserRouter>
  );
}
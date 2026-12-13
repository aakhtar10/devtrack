import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

// Route guards
import { ProtectedRoute } from "./guards/protected-route";
import { GuestRoute } from "./guards/guest-route";

// Layouts
import { AuthLayout } from "@/layouts/auth-layout";
import { DashboardLayout } from "@/layouts/dashboard-layout";

// Authentication pages
import { LoginPage } from "@/features/auth/pages/login-page";
import { RegisterPage } from "@/features/auth/pages/register-page";

// Organization pages
import { OrganizationsPage } from "@/features/organizations/pages/organizations-page";
import { OrganizationSettingsPage } from "@/features/organizations/pages/organization-settings-page";

// Membership pages
import { InvitationsPage } from "@/features/memberships/pages/invitations-page";
import { TeamPage } from "@/features/memberships/pages/team-page";

// Hooks
import { ProjectDetailsPage } from "@/features/projects/pages/project-details-page";
import { ProjectsPage } from "@/features/projects/pages/projects-page";
import { IssuesPage } from "@/features/issues/pages/issues-page";
import { DashboardPage } from "@/features/dashboard/pages/dashboard-page";



// 404 page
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

          {/* Organization selection */}
          <Route
            path="/organizations"
            element={<OrganizationsPage />}
          />

          {/* User-specific invitations */}
          <Route
            path="/invitations"
            element={<InvitationsPage />}
          />

          {/* Organization-specific workspace */}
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
  element={<DashboardPage />}
/>

           <Route
  path="projects"
  element={<ProjectsPage />}
/>

<Route
  path="projects/:projectId"
  element={<ProjectDetailsPage />}
/>

           <Route
  path="issues"
  element={<IssuesPage />}
/>

            <Route
              path="team"
              element={<TeamPage />}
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
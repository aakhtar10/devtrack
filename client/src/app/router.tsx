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

import { useAuth } from "@/features/auth/hooks/use-auth";

import { Button } from "@/components/ui/button";

// Temporary page until we implement organization management
function OrganizationsPlaceholder() {
  const { user, logout } = useAuth();

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background text-foreground">
      <h1 className="text-3xl font-semibold tracking-tight">
        Welcome, {user?.name}
      </h1>

      <p className="text-muted-foreground">
        Your organization workspace is coming next.
      </p>

      <Button variant="outline" onClick={logout}>
        Logout
      </Button>
    </main>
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
            element={<OrganizationsPlaceholder />}
          />
        </Route>

        {/* Fallback route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
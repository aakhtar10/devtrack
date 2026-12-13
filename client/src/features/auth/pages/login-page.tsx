import { Link } from "react-router-dom";

import { LoginForm } from "../components/login-form";

export function LoginPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Welcome back
        </h1>

        <p className="text-sm text-muted-foreground">
          Sign in to your DevTrack account.
        </p>
      </div>

      <LoginForm />

      <p className="text-center text-sm text-muted-foreground">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="font-medium text-indigo-600 hover:text-indigo-500 hover:underline dark:text-indigo-400"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
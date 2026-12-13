import { Layers, CheckCircle2, Circle, Clock } from "lucide-react";
import { Outlet } from "react-router-dom";

const previewIssues = [
  {
    title: "Implement authentication",
    status: "Done",
    icon: CheckCircle2,
    color: "text-emerald-400",
  },
  {
    title: "Build project dashboard",
    status: "In progress",
    icon: Clock,
    color: "text-blue-400",
  },
  {
    title: "Add issue filters",
    status: "Open",
    icon: Circle,
    color: "text-zinc-400",
  },
];

export function AuthLayout() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Desktop branding panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-zinc-950 p-12 text-white lg:flex">

        <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-500">
            <Layers className="size-6" />
          </div>

          <span className="text-xl font-semibold tracking-tight">
            DevTrack
          </span>
        </div>

        {/* Branding content */}
        <div className="relative max-w-lg space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl font-semibold leading-tight tracking-tight">
              Build together.
              <br />
              <span className="text-indigo-400">
                Ship better.
              </span>
            </h1>

            <p className="max-w-md text-lg text-zinc-400">
              Manage projects, track issues and collaborate
              with your engineering team in one workspace.
            </p>
          </div>

          {/* Example issue preview */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-300">
                Issues
              </span>

              <span className="text-xs text-zinc-500">
                Example project
              </span>
            </div>

            <div className="divide-y divide-zinc-800">
              {previewIssues.map((issue) => (
                <div
                  key={issue.title}
                  className="flex items-center gap-3 py-4"
                >
                  <issue.icon
                    className={`size-4 shrink-0 ${issue.color}`}
                  />

                  <span className="flex-1 text-sm text-zinc-300">
                    {issue.title}
                  </span>

                  <span
                    className={`text-xs ${issue.color}`}
                  >
                    {issue.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="relative text-sm text-zinc-500">
          © {new Date().getFullYear()} DevTrack
        </p>
      </aside>

      {/* Authentication content */}
      <main className="flex min-h-svh flex-col items-center justify-center bg-background px-6 py-12 text-foreground sm:px-12">

        {/* Mobile logo */}
        <div className="mb-10 flex items-center gap-3 lg:hidden">
          <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-500 text-white">
            <Layers className="size-6" />
          </div>

          <span className="text-xl font-semibold">
            DevTrack
          </span>
        </div>

        <div className="w-full max-w-sm">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
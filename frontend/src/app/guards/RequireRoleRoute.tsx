import { Navigate, Outlet } from "react-router";
import type { Role } from "@shared/api.types";
import { useAuth } from "@/app/providers/AuthProvider";
import { homeForRole } from "@/features/auth/auth.routes";

export function RequireRoleRoute({ roles }: { roles: readonly Role[] }) {
  const { status, user, retry } = useAuth();

  if (status === "loading") {
    return (
      <main aria-busy="true" aria-live="polite" className="min-h-svh px-4 py-16 text-center">
        Checking your session...
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="mx-auto flex min-h-svh max-w-xl flex-col items-start justify-center gap-4 px-4 py-16">
        <h1 className="text-2xl font-bold text-[#15162B]">We can’t reach UPORA right now</h1>
        <p className="text-sm leading-6 text-[#5F6074]">
          Check your connection and try again.
        </p>
        <button
          className="rounded-xl bg-[#7657F6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6546E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7657F6]"
          onClick={retry}
          type="button"
        >
          Try again
        </button>
      </main>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to={homeForRole(user.role)} replace />;

  return <Outlet />;
}

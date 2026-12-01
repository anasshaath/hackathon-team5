import { Navigate, Outlet } from "react-router";
import { useAuth } from "@/app/providers/AuthProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { buttonPrimary, pageWrap, sectionIntro, sectionTitle } from "@/components/layout/page-layout";
import { homeForRole } from "@/features/auth/auth.routes";
import { cn } from "@/lib/utils";

// For /login and /signup: signed-out visitors only. Waits for /auth/me before deciding.
export function GuestRoute() {
  const { status, user, retry } = useAuth();

  if (status === "loading") {
    return <div aria-busy="true" aria-label="Loading" className="min-h-svh" />;
  }
  if (status === "error") {
    return (
      <>
        <SiteHeader />
        <main id="main" className="pt-36">
          <div role="alert" className={cn(pageWrap, "flex flex-col items-start gap-4")}>
            <h1 className={sectionTitle}>We can’t reach UPORA right now</h1>
            <p className={sectionIntro}>Check your connection and try again.</p>
            <button type="button" onClick={retry} className={buttonPrimary}>Try again</button>
          </div>
        </main>
      </>
    );
  }
  if (user) return <Navigate to={homeForRole(user.role)} replace />;
  return <Outlet />;
}

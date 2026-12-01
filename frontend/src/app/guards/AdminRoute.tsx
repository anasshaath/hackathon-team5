import { Link, Navigate, Outlet } from "react-router";
import { useAuth } from "@/app/providers/AuthProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { buttonPrimary, pageWrap, sectionIntro, sectionTitle } from "@/components/layout/page-layout";
import { cn } from "@/lib/utils";

// For /admin. Navigation only: the API checks the role again on every request.
export function AdminRoute() {
  const { status, user, retry } = useAuth();

  if (status === "loading") {
    return <div aria-busy="true" aria-label="Loading" className="min-h-svh" />;
  }
  if (status === "ready" && !user) return <Navigate to="/login" replace />;
  if (status === "ready" && user?.role === "admin") return <Outlet />;

  const failed = status === "error";
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-36">
        <div role="alert" className={cn(pageWrap, "flex flex-col items-start gap-4")}>
          <h1 className={sectionTitle}>{failed ? "We can’t reach UPORA right now" : "Admins only"}</h1>
          <p className={sectionIntro}>
            {failed ? "Check your connection and try again." : "Your account doesn’t have permission to open this page."}
          </p>
          {failed ? (
            <button type="button" onClick={retry} className={buttonPrimary}>Try again</button>
          ) : (
            <Link to="/" className={buttonPrimary}>Return home</Link>
          )}
        </div>
      </main>
    </>
  );
}

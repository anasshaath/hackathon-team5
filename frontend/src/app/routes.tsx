import { Link, Route, Routes } from "react-router";
import { useAuth } from "@/app/providers/AuthProvider";
import { RequireRoleRoute } from "@/app/guards/RequireRoleRoute";
import { GuestRoute } from "@/app/guards/GuestRoute";
import { AdminAccountsPage } from "@/features/admin/AdminAccountsPage";
import { AdminPage } from "@/features/admin/AdminPage";
import { AboutPage } from "@/features/about/AboutPage";
import { LoginPage } from "@/features/auth/LoginPage";
import { SignupPage } from "@/features/auth/SignupPage";
import { HomePage } from "@/features/home/HomePage";
import { InstructorPage } from "@/features/instructor/InstructorPage";
import { MyCoursesPage } from "@/features/learning/MyCoursesPage";

function StudentDashboardRoute() {
  const { logout } = useAuth();
  return <MyCoursesPage onSignOut={logout} />;
}

function AdminDashboardRoute() {
  const { logout } = useAuth();
  return <AdminPage onSignOut={logout} />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/instructor" element={<main className="mx-auto max-w-5xl p-8"><InstructorPage /></main>} />
      <Route path="/about" element={<AboutPage />} />
      <Route element={<RequireRoleRoute roles={["student"]} />}>
        <Route path="/my-courses" element={<StudentDashboardRoute />} />
      </Route>
      <Route element={<RequireRoleRoute roles={["admin"]} />}>
        <Route path="/admin" element={<AdminDashboardRoute />} />
        <Route path="/admin/accounts" element={<AdminAccountsPage />} />
      </Route>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
      <Route path="*" element={<main className="mx-auto max-w-5xl p-8"><h1>Page not found</h1><Link to="/">Return home</Link></main>} />
    </Routes>
  );
}

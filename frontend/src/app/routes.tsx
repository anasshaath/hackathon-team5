import { Link, Route, Routes } from "react-router";
import { AdminRoute } from "@/app/guards/AdminRoute";
import { GuestRoute } from "@/app/guards/GuestRoute";
import { AboutPage } from "@/features/about/AboutPage";
import { AdminPage } from "@/features/admin/AdminPage";
import { LoginPage } from "@/features/auth/LoginPage";
import { SignupPage } from "@/features/auth/SignupPage";
import { HomePage } from "@/features/home/HomePage";
import { InstructorPage } from "@/features/instructor/InstructorPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/instructor" element={<main className="mx-auto max-w-5xl p-8"><InstructorPage /></main>} />
      <Route path="/about" element={<AboutPage />} />
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminPage />} />
      </Route>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
      <Route path="*" element={<main className="mx-auto max-w-5xl p-8"><h1>Page not found</h1><Link to="/">Return home</Link></main>} />
    </Routes>
  );
}

import { Link, Route, Routes } from "react-router";
import { GuestRoute } from "@/app/guards/GuestRoute";
import { AboutPage } from "@/features/about/AboutPage";
import { AccountManagementPage } from '@/features/admin/AccountManagementPage';
import { LoginPage } from "@/features/auth/LoginPage";
import { SignupPage } from "@/features/auth/SignupPage";
import { HomePage } from "@/features/home/HomePage";
import { LiveInstructorPage } from "@/features/instructor/LiveInstructorPage";
import { ProtectedRoute } from './guards/ProtectedRoute';
import { CatalogPage } from '@/features/courses/CatalogPage';
import { CourseDetailsPage } from '@/features/courses/CourseDetailsPage';
import { MyCoursesPage } from '@/features/learning/MyCoursesPage';
import { LearningPage } from '@/features/learning/LearningPage';
import { CourseEditorPage } from '@/features/instructor/CourseEditorPage';
import { CourseStudentsPage } from '@/features/instructor/CourseStudentsPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { AdminPage } from '@/features/admin/AdminPage';
import { PageShell } from '@/components/PageShell';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/courses" element={<CatalogPage />} />
      <Route path="/courses/:courseId" element={<CourseDetailsPage />} />
      <Route element={<ProtectedRoute roles={['student']} />}>
        <Route path="/my-courses" element={<MyCoursesPage />} />
      </Route>
      <Route element={<ProtectedRoute roles={['student', 'instructor']} />}>
        <Route path="/learn/:courseId/sections/:sectionId" element={<LearningPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route element={<ProtectedRoute roles={['instructor']} />}>
        <Route path="/instructor" element={<LiveInstructorPage />} />
        <Route path="/instructor/courses/new" element={<CourseEditorPage />} />
        <Route path="/instructor/courses/:courseId/edit" element={<CourseEditorPage />} />
        <Route path="/instructor/courses/:courseId/students" element={<CourseStudentsPage />} />
      </Route>
      <Route element={<ProtectedRoute roles={['admin']} />}>
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/accounts" element={<AccountManagementPage />} />
      </Route>
      <Route path="/about" element={<AboutPage />} />
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
      <Route path="*" element={<PageShell title="Page not found"><Link className="lms-link" to="/">Return home</Link></PageShell>} />
    </Routes>
  );
}

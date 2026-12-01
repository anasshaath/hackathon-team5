import { Link, Route, Routes } from "react-router";
import { HomePage } from "@/features/home/HomePage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="*" element={<main className="mx-auto max-w-5xl p-8"><h1>Page not found</h1><Link to="/">Return home</Link></main>} />
    </Routes>
  );
}

import { Link, Route, Routes } from "react-router";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<h1 className="text-3xl font-semibold">Mini LMS</h1>} />
      <Route path="*" element={<><h1>Page not found</h1><Link to="/">Return home</Link></>} />
    </Routes>
  );
}

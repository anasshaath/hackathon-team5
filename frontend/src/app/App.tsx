import { BrowserRouter } from "react-router";
import { AppRoutes } from "./routes";

export function App() {
  return <BrowserRouter><main className="mx-auto max-w-5xl p-8"><AppRoutes /></main></BrowserRouter>;
}

import { BrowserRouter } from "react-router";
import { AuthProvider } from "./providers/AuthProvider";
import { AppRoutes } from "./routes";
import { ErrorBoundary } from '@/components/ErrorBoundary';

// Each page owns its layout: the home page is full width, other pages wrap themselves in a container.
export function App() {
  return <ErrorBoundary><BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter></ErrorBoundary>;
}

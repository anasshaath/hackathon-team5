import { BrowserRouter } from "react-router";
import { AppRoutes } from "./routes";

// Each page owns its layout: the home page is full width, other pages wrap themselves in a container.
export function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>;
}

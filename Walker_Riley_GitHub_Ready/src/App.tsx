import "./App.css";
import ConsoleShell from "./components/ConsoleShell";
import PacklessCaseStudy from "./components/PacklessCaseStudy";
import CareerPage from "./components/CareerPage";

// Lightweight pathname routing , the same approach already used for
// /packless. React Router is not a dependency of this project and the
// route count does not justify adding one; Netlify's SPA redirect
// (public/_redirects + netlify.toml) serves index.html for every path,
// so a hard refresh on any route below still lands here.
const CAREER_ROUTES = ["/career", "/professional-profile", "/joseph-riley"];

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "").toLowerCase() || "/";

  if (path === "/packless") return <PacklessCaseStudy />;
  if (CAREER_ROUTES.includes(path)) return <CareerPage />;
  return <ConsoleShell />;
}

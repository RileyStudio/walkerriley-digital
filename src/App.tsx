import "./App.css";
import ConsoleShell from "./components/ConsoleShell";
import PacklessCaseStudy from "./components/PacklessCaseStudy";

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  return path === "/packless" ? <PacklessCaseStudy /> : <ConsoleShell />;
}

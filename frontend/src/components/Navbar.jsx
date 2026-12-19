import { useLocation } from "react-router-dom";

const pageTitles = {
  "/": "Dashboard",
  "/apis": "API Registry",
  "/monitoring": "Monitoring",
  "/incidents": "Incidents",
};

export default function Navbar() {
  const location = useLocation();

  return (
    <header className="h-20 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-8">

      <h2 className="text-xl font-semibold text-white">
        {pageTitles[location.pathname] || "API Sentinel"}
      </h2>

      <span className="text-sm text-slate-400">
        API Sentinel
      </span>

    </header>
  );
}
import { NavLink } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  Server,
  Activity,
  TriangleAlert,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "API Registry", path: "/apis", icon: Server },
  { name: "Monitoring", path: "/monitoring", icon: Activity },
  { name: "Incidents", path: "/incidents", icon: TriangleAlert },
];

export default function Sidebar() {
  return (
    <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 p-5">

      <div className="flex items-center gap-3 mb-10">
        <ShieldCheck size={36} className="text-cyan-400" />

        <div>
          <h1 className="text-xl font-bold text-white">
            API Sentinel
          </h1>
          <p className="text-xs text-slate-400">
            API Reliability Platform
          </p>
        </div>
      </div>

      <nav className="space-y-2">
        {menuItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                isActive
                  ? "bg-cyan-500/15 text-cyan-400"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Icon size={20} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

    </aside>
  );
}
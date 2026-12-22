
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Activity,
  AlertTriangle,
  Settings,
  Cloud,
  ShieldCheck,
} from "lucide-react";

const navigation = [
  { name: "Overview", icon: LayoutDashboard, path: "/" },
  { name: "Monitoring", icon: Activity, path: "/monitoring" },
  { name: "Incidents", icon: AlertTriangle, path: "/incidents" },
  { name: "Settings", icon: Settings, path: "/settings" },
];

function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-[#0d1423] border-r border-slate-800 flex flex-col shrink-0">
      <div className="h-20 flex items-center gap-3 px-6 border-b border-slate-800">
        <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
          <Cloud size={23} className="text-cyan-400" />
        </div>

        <div>
          <h1 className="text-xl font-bold text-white">CloudPulse</h1>
          <p className="text-xs text-slate-500">
            Infrastructure Monitoring
          </p>
        </div>
      </div>

      <div className="px-4 py-6 flex-1">
        <p className="text-xs uppercase tracking-wider text-slate-500 px-3 mb-4">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3 rounded-lg transition ${
                    isActive
                      ? "bg-cyan-500/10 text-cyan-400"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                <span className="text-sm font-medium">{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50">
          <ShieldCheck className="text-emerald-400" size={22} />

          <div>
            <p className="text-sm text-white font-medium">
              Security enabled
            </p>
            <p className="text-xs text-slate-500">
              CloudPulse protection
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;

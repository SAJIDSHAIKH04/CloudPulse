
import { Bell, Search, User, ChevronDown } from "lucide-react";

function Header({ title, subtitle }) {
  return (
    <header className="h-20 border-b border-slate-800 bg-[#0d1423] flex items-center justify-between px-8">

      <div>
        <h2 className="text-xl font-semibold text-white">
          {title || "Overview"}
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          {subtitle || "Monitor your infrastructure performance"}
        </p>
      </div>

      <div className="flex items-center gap-5">

        <div className="hidden md:flex items-center gap-2 bg-slate-800/70 px-3 py-2 rounded-lg border border-slate-700">
          <Search size={17} className="text-slate-500" />

          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none text-sm text-white placeholder:text-slate-500 w-36"
          />
        </div>

        <button className="relative p-2 text-slate-400 hover:text-white transition">
          <Bell size={20} />

          <span className="absolute top-1 right-1 w-2 h-2 bg-cyan-400 rounded-full"></span>
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-slate-800">

          <div className="w-9 h-9 rounded-full bg-cyan-500/15 flex items-center justify-center">
            <User size={19} className="text-cyan-400" />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-medium text-white">
              Admin
            </p>

            <p className="text-xs text-slate-500">
              CloudPulse User
            </p>
          </div>

          <ChevronDown size={16} className="text-slate-500" />

        </div>

      </div>

    </header>
  );
}

export default Header;

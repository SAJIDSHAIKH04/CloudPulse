
import { TrendingUp, TrendingDown } from "lucide-react";

function StatCard({
  title,
  value,
  change,
  icon: Icon,
  color = "cyan",
  trend = "up",
  description
}) {
  const colorStyles = {
    cyan: "bg-cyan-500/10 text-cyan-400",
    emerald: "bg-emerald-500/10 text-emerald-400",
    red: "bg-red-500/10 text-red-400",
    purple: "bg-purple-500/10 text-purple-400",
    amber: "bg-amber-500/10 text-amber-400"
  };

  const TrendIcon =
    trend === "down" ? TrendingDown : TrendingUp;

  return (
    <div className="bg-[#111b2e] border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition">

      <div className="flex items-center justify-between">

        <p className="text-sm text-slate-400 font-medium">
          {title}
        </p>

        {Icon && (
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorStyles[color] || colorStyles.cyan}`}>
            <Icon size={20} />
          </div>
        )}

      </div>

      <div className="mt-5">

        <h3 className="text-3xl font-bold text-white">
          {value}
        </h3>

        <div className="flex items-center gap-2 mt-3">

          {change && (
            <span className={`flex items-center gap-1 text-xs font-medium ${
              trend === "down"
                ? "text-emerald-400"
                : "text-emerald-400"
            }`}>
              <TrendIcon size={14} />
              {change}
            </span>
          )}

          <span className="text-xs text-slate-500">
            {description || "Compared to previous period"}
          </span>

        </div>

      </div>

    </div>
  );
}

export default StatCard;

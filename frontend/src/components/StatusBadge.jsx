
function StatusBadge({ status }) {
  const styles = {
    online: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    offline: "bg-red-500/10 text-red-400 border-red-500/20",
    timeout: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    error: "bg-red-500/10 text-red-400 border-red-500/20",
    open: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    resolved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    critical: "bg-red-500/10 text-red-400 border-red-500/20",
    high: "bg-orange-500/10 text-orange-400 border-orange-500/20"
  };

  const normalizedStatus = status?.toLowerCase() || "unknown";

  const badgeStyle =
    styles[normalizedStatus] ||
    "bg-slate-500/10 text-slate-400 border-slate-500/20";

  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium capitalize ${badgeStyle}`}>

      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>

      {normalizedStatus}

    </span>
  );
}

export default StatusBadge;

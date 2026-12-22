
import { useEffect, useState } from "react";
import { RefreshCw, Search, AlertTriangle, ShieldCheck } from "lucide-react";
import {
  getIncidents,
  getIncidentSummary,
} from "../services/api";
import StatusBadge from "../components/StatusBadge";

function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadIncidents = async () => {
    setError("");

    try {
      const [incidentsResponse, summaryResponse] = await Promise.all([
        getIncidents({ limit: 100 }),
        getIncidentSummary(),
      ]);

      setIncidents(incidentsResponse.data);
      setSummary(summaryResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load incident information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchIncidents = async () => {
      try {
        const [incidentsResponse, summaryResponse] = await Promise.all([
          getIncidents({ limit: 100 }),
          getIncidentSummary(),
        ]);

        if (cancelled) return;

        setIncidents(incidentsResponse.data);
        setSummary(summaryResponse.data);
      } catch (err) {
        if (cancelled) return;

        setError(
          err.response?.data?.detail || "Unable to load incident information."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchIncidents();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredIncidents = incidents.filter((incident) => {
    const matchesSearch =
      incident.url.toLowerCase().includes(search.toLowerCase()) ||
      String(incident.id).includes(search);

    const matchesStatus =
      statusFilter === "all" || incident.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Incidents</h2>
          <p className="text-sm text-slate-400 mt-1">
            Track service failures and recovery events.
          </p>
        </div>

        <button
          onClick={loadIncidents}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Total Incidents",
            value: summary?.total_incidents ?? 0,
            icon: AlertTriangle,
            color: "text-cyan-400",
          },
          {
            label: "Open Incidents",
            value: summary?.open_incidents ?? 0,
            icon: AlertTriangle,
            color: "text-amber-400",
          },
          {
            label: "Resolved Incidents",
            value: summary?.resolved_incidents ?? 0,
            icon: ShieldCheck,
            color: "text-emerald-400",
          },
          {
            label: "Critical Incidents",
            value: summary?.critical_incidents ?? 0,
            icon: AlertTriangle,
            color: "text-red-400",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="bg-[#111b2e] border border-slate-800 rounded-xl p-5"
            >
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-400">{item.label}</p>
                <Icon size={20} className={item.color} />
              </div>
              <p className="text-3xl font-bold text-white mt-4">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="bg-[#111b2e] border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Incident History
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Review detected failures and their recovery status.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search URL or ID..."
                className="w-full sm:w-56 pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white outline-none focus:border-cyan-500"
            >
              <option value="all">All statuses</option>
              <option value="open">Open</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">
            Loading incidents...
          </div>
        ) : filteredIncidents.length === 0 ? (
          <div className="p-12 text-center">
            <ShieldCheck
              size={36}
              className="mx-auto text-emerald-400 mb-3"
            />
            <p className="text-white font-medium">No incidents found</p>
            <p className="text-sm text-slate-500 mt-1">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-900/60 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Incident</th>
                  <th className="px-5 py-4">Service URL</th>
                  <th className="px-5 py-4">Severity</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Occurrences</th>
                  <th className="px-5 py-4">Started At</th>
                  <th className="px-5 py-4">Resolved At</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {filteredIncidents.map((incident) => (
                  <tr
                    key={incident.id}
                    className="hover:bg-slate-800/30 transition"
                  >
                    <td className="px-5 py-4 text-sm font-medium text-white">
                      #{incident.id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-slate-300 max-w-xs break-all">
                        {incident.url}
                      </p>
                      <p className="text-xs text-slate-500 mt-1 max-w-xs break-words">
                        {incident.failure_reason || "No failure details"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={incident.severity} />
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={incident.status} />
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {incident.occurrence_count}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-400 whitespace-nowrap">
                      {new Date(incident.started_at).toLocaleString()}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-400 whitespace-nowrap">
                      {incident.resolved_at
                        ? new Date(incident.resolved_at).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Incidents;

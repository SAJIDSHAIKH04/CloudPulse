
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Globe,
  Activity,
  AlertTriangle,
  Clock,
  RefreshCw,
  Server,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";

import {
  getTargets,
  getMonitoringHistory,
  getIncidentSummary,
  getOpenIncidents,
} from "../services/api";


function Dashboard() {
  const [targets, setTargets] = useState([]);
  const [history, setHistory] = useState([]);
  const [incidentSummary, setIncidentSummary] = useState(null);
  const [openIncidents, setOpenIncidents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        targetsResponse,
        historyResponse,
        summaryResponse,
        openIncidentsResponse,
      ] = await Promise.all([
        getTargets(),
        getMonitoringHistory({ limit: 100 }),
        getIncidentSummary(),
        getOpenIncidents({ limit: 5 }),
      ]);

      setTargets(targetsResponse.data);
      setHistory(historyResponse.data);
      setIncidentSummary(summaryResponse.data);
      setOpenIncidents(openIncidentsResponse.data);

    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to connect to CloudPulse API. Check that your backend is running."
      );

    } finally {
      setLoading(false);
    }
  }, []);
useEffect(() => {
  let cancelled = false;

  const fetchDashboard = async () => {
    setError("");

    try {
      const [
        targetsResponse,
        historyResponse,
        summaryResponse,
        openIncidentsResponse,
      ] = await Promise.all([
        getTargets(),
        getMonitoringHistory({ limit: 100 }),
        getIncidentSummary(),
        getOpenIncidents({ limit: 5 }),
      ]);

      if (cancelled) return;

      setTargets(targetsResponse.data);
      setHistory(historyResponse.data);
      setIncidentSummary(summaryResponse.data);
      setOpenIncidents(openIncidentsResponse.data);

    } catch (err) {
      if (cancelled) return;

      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to connect to CloudPulse API. Check that your backend is running."
      );

    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  fetchDashboard();

  return () => {
    cancelled = true;
  };
}, []);

  // Get the latest monitoring result for each URL.
  const latestResults = useMemo(() => {
    const latestByUrl = new Map();

    [...history]
      .sort(
        (a, b) =>
          new Date(b.checked_at) - new Date(a.checked_at)
      )
      .forEach((record) => {
        if (!latestByUrl.has(record.url)) {
          latestByUrl.set(record.url, record);
        }
      });

    return [...latestByUrl.values()];
  }, [history]);

  const onlineCount = latestResults.filter(
    (record) => record.status === "online"
  ).length;

  const offlineCount = latestResults.filter(
    (record) => record.status !== "online"
  ).length;

  const averageResponseTime = history.length
    ? history.reduce(
        (total, record) => total + (record.response_time_ms || 0),
        0
      ) / history.filter(
        (record) => record.response_time_ms !== null
      ).length
    : 0;

  const chartData = useMemo(() => {
    return [...history]
      .filter((record) => record.response_time_ms !== null)
      .sort(
        (a, b) =>
          new Date(a.checked_at) - new Date(b.checked_at)
      )
      .slice(-12)
      .map((record) => ({
        time: new Date(record.checked_at).toLocaleTimeString(
          [],
          { hour: "2-digit", minute: "2-digit" }
        ),
        response: Number(record.response_time_ms),
      }));
  }, [history]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            size={30}
            className="mx-auto animate-spin text-cyan-400"
          />
          <p className="mt-4 text-slate-400">
            Loading CloudPulse dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-8 text-center">
        <XCircle className="mx-auto text-red-400" size={36} />

        <h3 className="mt-4 text-lg font-semibold text-white">
          Dashboard connection failed
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          {error}
        </p>

        <button
          onClick={loadDashboard}
          className="mt-5 rounded-lg bg-cyan-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">

      {/* Page heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-2xl font-bold text-white">
            Infrastructure Overview
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Monitor your websites and infrastructure health.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white transition hover:bg-slate-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>

      </div>


      {/* Statistics */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Websites"
          value={targets.length}
          icon={Globe}
          color="cyan"
          description="Registered monitoring targets"
        />

        <StatCard
          title="Online Websites"
          value={onlineCount}
          icon={CheckCircle2}
          color="emerald"
          description="Latest recorded status"
        />

        <StatCard
          title="Open Incidents"
          value={incidentSummary?.open_incidents ?? 0}
          icon={AlertTriangle}
          color="red"
          description="Currently unresolved"
        />

        <StatCard
          title="Average Response"
          value={
            history.some((record) => record.response_time_ms !== null)
              ? `${Math.round(averageResponseTime)} ms`
              : "N/A"
          }
          icon={Clock}
          color="purple"
          description="Based on recorded checks"
        />

      </div>


      {/* Chart and system status */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        <div className="rounded-xl border border-slate-800 bg-[#111b2e] p-5 xl:col-span-2">

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white">
                Response Time
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Latest recorded monitoring checks
              </p>
            </div>

            <Activity className="text-cyan-400" size={21} />
          </div>

          {chartData.length > 0 ? (
            <div className="h-64 w-full">

              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>

                  <defs>
                    <linearGradient
                      id="responseGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#06b6d4"
                        stopOpacity={0.3}
                      />

                      <stop
                        offset="100%"
                        stopColor="#06b6d4"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#263449"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="time"
                    stroke="#64748b"
                    tick={{ fontSize: 11 }}
                  />

                  <YAxis
                    stroke="#64748b"
                    tick={{ fontSize: 11 }}
                    unit=" ms"
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0d1423",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#fff",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="response"
                    stroke="#06b6d4"
                    strokeWidth={2}
                    fill="url(#responseGradient)"
                  />

                </AreaChart>
              </ResponsiveContainer>

            </div>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              No response-time data available yet.
            </div>
          )}

        </div>


        {/* Infrastructure status */}

        <div className="rounded-xl border border-slate-800 bg-[#111b2e] p-5">

          <h3 className="font-semibold text-white">
            Infrastructure Status
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Latest recorded website checks
          </p>

          <div className="mt-7 space-y-6">

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-emerald-500/10 p-2">
                  <CheckCircle2
                    size={20}
                    className="text-emerald-400"
                  />
                </div>

                <span className="text-sm text-slate-300">
                  Online
                </span>
              </div>

              <span className="font-semibold text-white">
                {onlineCount}
              </span>

            </div>

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-red-500/10 p-2">
                  <XCircle size={20} className="text-red-400" />
                </div>

                <span className="text-sm text-slate-300">
                  Not online
                </span>
              </div>

              <span className="font-semibold text-white">
                {offlineCount}
              </span>

            </div>

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-cyan-500/10 p-2">
                  <Server size={20} className="text-cyan-400" />
                </div>

                <span className="text-sm text-slate-300">
                  Registered targets
                </span>
              </div>

              <span className="font-semibold text-white">
                {targets.length}
              </span>

            </div>

          </div>

          <div className="mt-8 border-t border-slate-800 pt-5">
            <p className="text-xs text-slate-500">
              Targets without a recorded check are not included in the online/offline counts.
            </p>
          </div>

        </div>

      </div>


      {/* Recent monitoring activity */}

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111b2e]">

        <div className="flex items-center justify-between border-b border-slate-800 p-5">

          <div>
            <h3 className="font-semibold text-white">
              Recent Monitoring Activity
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Latest recorded website checks
            </p>
          </div>

          <Activity size={20} className="text-cyan-400" />

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="bg-slate-900/50">
              <tr className="text-xs uppercase text-slate-500">
                <th className="px-5 py-4 font-medium">Website</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">HTTP Code</th>
                <th className="px-5 py-4 font-medium">Response Time</th>
                <th className="px-5 py-4 font-medium">Last Checked</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">

              {history.slice(0, 8).map((record) => (

                <tr
                  key={record.id}
                  className="transition hover:bg-slate-800/30"
                >

                  <td className="max-w-xs truncate px-5 py-4 text-sm text-white">
                    {record.url}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={record.status} />
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-400">
                    {record.http_status_code ?? "—"}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-400">
                    {record.response_time_ms !== null
                      ? `${record.response_time_ms} ms`
                      : "—"}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-500">
                    {formatDate(record.checked_at)}
                  </td>

                </tr>

              ))}

              {history.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No monitoring records available yet.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* Open incidents */}

      <div className="rounded-xl border border-slate-800 bg-[#111b2e]">

        <div className="border-b border-slate-800 p-5">
          <h3 className="font-semibold text-white">
            Recent Open Incidents
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Websites currently experiencing issues
          </p>
        </div>

        <div className="divide-y divide-slate-800">

          {openIncidents.length > 0 ? (
            openIncidents.map((incident) => (

              <div
                key={incident.id}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >

                <div>
                  <p className="text-sm font-medium text-white">
                    {incident.url}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {incident.failure_reason || "Monitoring failure"}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={incident.severity} />
                  <StatusBadge status={incident.status} />
                </div>

              </div>

            ))
          ) : (
            <div className="p-8 text-center text-sm text-slate-500">
              No open incidents. Your recorded incident list is clear.
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default Dashboard;

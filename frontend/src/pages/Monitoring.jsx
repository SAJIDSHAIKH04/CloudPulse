
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  RefreshCw,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  Globe,
} from "lucide-react";

import {
  getTargets,
  getMonitoringHistory,
  createTarget,
  updateTarget,
  deleteTarget,
  checkWebsite,
} from "../services/api";

import StatusBadge from "../components/StatusBadge";

const initialForm = {
  name: "",
  url: "",
  interval_seconds: 60,
};

function Monitoring() {
  const [targets, setTargets] = useState([]);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [checkingId, setCheckingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  // --------------------------------------------------
  // ERROR HANDLER
  // --------------------------------------------------

  const getErrorMessage = (err, fallback) => {
    const detail = err.response?.data?.detail;

    if (Array.isArray(detail)) {
      return detail
        .map((item) => item.msg || "Validation error")
        .join(", ");
    }

    if (typeof detail === "string") {
      return detail;
    }

    return fallback;
  };

  // --------------------------------------------------
  // LOAD MONITORING DATA
  // --------------------------------------------------

  const loadData = useCallback(async () => {
    setError("");

    try {
      const [targetsResponse, historyResponse] = await Promise.all([
        getTargets(),
        getMonitoringHistory({ limit: 100 }),
      ]);

      setTargets(targetsResponse.data);
      setHistory(historyResponse.data);
    } catch (err) {
      console.error("Monitoring loading error:", err);

      setError(
        getErrorMessage(
          err,
          "Unable to load monitoring data. Check your backend connection."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setError("");

      try {
        const [targetsResponse, historyResponse] = await Promise.all([
          getTargets(),
          getMonitoringHistory({ limit: 100 }),
        ]);

        if (cancelled) return;

        setTargets(targetsResponse.data);
        setHistory(historyResponse.data);
      } catch (err) {
        if (cancelled) return;

        console.error("Monitoring loading error:", err);

        setError(
          getErrorMessage(
            err,
            "Unable to load monitoring data. Check your backend connection."
          )
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, []);

  // --------------------------------------------------
  // LATEST MONITORING RESULT PER URL
  // --------------------------------------------------

  const latestByUrl = {};

  history.forEach((record) => {
    if (
      !latestByUrl[record.url] ||
      new Date(record.checked_at) >
        new Date(latestByUrl[record.url].checked_at)
    ) {
      latestByUrl[record.url] = record;
    }
  });

  // --------------------------------------------------
  // SEARCH FILTER
  // --------------------------------------------------

  const filteredTargets = targets.filter((target) => {
    const query = search.toLowerCase();

    return (
      target.name.toLowerCase().includes(query) ||
      target.url.toLowerCase().includes(query)
    );
  });

  // --------------------------------------------------
  // OPEN ADD FORM
  // --------------------------------------------------

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // --------------------------------------------------
  // OPEN EDIT FORM
  // --------------------------------------------------

  const openEditForm = (target) => {
    setEditingId(target.id);

    setForm({
      name: target.name,
      url: target.url,
      interval_seconds: target.interval_seconds,
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // --------------------------------------------------
  // FORM INPUT CHANGE
  // --------------------------------------------------

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // --------------------------------------------------
  // CREATE / UPDATE TARGET
  // --------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      name: form.name.trim(),
      url: form.url.trim(),
      interval_seconds: Number(form.interval_seconds),
    };

    try {
      if (editingId) {
        await updateTarget(editingId, payload);
        setSuccess("Monitoring target updated successfully.");
      } else {
        await createTarget(payload);
        setSuccess("Monitoring target added successfully.");
      }

      setShowForm(false);
      setForm(initialForm);
      setEditingId(null);

      await loadData();
    } catch (err) {
      console.error("Target save error:", err);

      setError(
        getErrorMessage(
          err,
          "Unable to save target. Please check the entered details."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // DELETE TARGET
  // --------------------------------------------------

  const handleDelete = async (target) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${target.name}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteTarget(target.id);

      setSuccess("Monitoring target deleted successfully.");

      await loadData();
    } catch (err) {
      console.error("Target deletion error:", err);

      setError(
        getErrorMessage(err, "Unable to delete monitoring target.")
      );
    }
  };

  // --------------------------------------------------
  // MANUAL WEBSITE CHECK
  // --------------------------------------------------

  const handleManualCheck = async (target) => {
    setCheckingId(target.id);
    setError("");
    setSuccess("");

    try {
      await checkWebsite(target.url);

      setSuccess(`Manual check completed for ${target.name}.`);

      await loadData();
    } catch (err) {
      console.error("Manual check error:", err);

      setError(
        getErrorMessage(err, `Unable to check ${target.name}.`)
      );
    } finally {
      setCheckingId(null);
    }
  };

  // --------------------------------------------------
  // MONITORING STATISTICS
  // --------------------------------------------------

  const onlineCount = targets.filter(
    (target) => latestByUrl[target.url]?.status === "online"
  ).length;

  const offlineCount = targets.filter(
    (target) =>
      latestByUrl[target.url] &&
      latestByUrl[target.url].status !== "online"
  ).length;

  const averageResponseTime = (() => {
    const values = targets
      .map((target) => latestByUrl[target.url]?.response_time_ms)
      .filter((value) => value !== null && value !== undefined);

    if (!values.length) return null;

    return (
      values.reduce((total, value) => total + value, 0) /
      values.length
    );
  })();

  // --------------------------------------------------
  // PAGE UI
  // --------------------------------------------------

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Monitoring
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            Manage and monitor your websites and services.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={loadData}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openAddForm}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500 text-slate-950 font-semibold hover:bg-cyan-400"
          >
            <Plus size={17} />
            Add Target
          </button>
        </div>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {success && (
        <div className="p-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-sm">
          {success}
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="bg-[#111b2e] border border-slate-800 rounded-xl p-5">
          <p className="text-sm text-slate-400">
            Total Targets
          </p>

          <p className="text-3xl font-bold text-white mt-2">
            {targets.length}
          </p>
        </div>

        <div className="bg-[#111b2e] border border-slate-800 rounded-xl p-5">
          <p className="text-sm text-slate-400">
            Online
          </p>

          <p className="text-3xl font-bold text-emerald-400 mt-2">
            {onlineCount}
          </p>
        </div>

        <div className="bg-[#111b2e] border border-slate-800 rounded-xl p-5">
          <p className="text-sm text-slate-400">
            Average Response Time
          </p>

          <p className="text-3xl font-bold text-white mt-2">
            {averageResponseTime === null
              ? "N/A"
              : `${averageResponseTime.toFixed(0)} ms`}
          </p>

          <p className="text-xs text-slate-500 mt-1">
            {offlineCount} targets currently not online
          </p>
        </div>

      </div>

      {/* MONITORED SERVICES */}

      <div className="bg-[#111b2e] border border-slate-800 rounded-xl overflow-hidden">

        <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

          <div>
            <h3 className="text-lg font-semibold text-white">
              Monitored Services
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              Your registered monitoring targets
            </p>
          </div>

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search targets..."
              className="w-full sm:w-64 pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white outline-none focus:border-cyan-500"
            />
          </div>

        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">
            Loading monitoring targets...
          </div>
        ) : filteredTargets.length === 0 ? (
          <div className="p-12 text-center">
            <Globe
              size={35}
              className="mx-auto text-slate-600 mb-3"
            />

            <p className="text-white font-medium">
              No monitoring targets found
            </p>

            <p className="text-sm text-slate-500 mt-1">
              Add a website to start monitoring it.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">

              <thead className="bg-slate-900/60 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Service</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Response Time</th>
                  <th className="px-5 py-4">Interval</th>
                  <th className="px-5 py-4">Last Checked</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">

                {filteredTargets.map((target) => {
                  const latest = latestByUrl[target.url];

                  return (
                    <tr
                      key={target.id}
                      className="hover:bg-slate-800/30 transition"
                    >

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-white">
                          {target.name}
                        </p>

                        <a
                          href={target.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-cyan-400 hover:underline flex items-center gap-1 mt-1"
                        >
                          {target.url}
                          <ExternalLink size={11} />
                        </a>
                      </td>

                      <td className="px-5 py-4">
                        {latest ? (
                          <StatusBadge status={latest.status} />
                        ) : (
                          <StatusBadge status="unknown" />
                        )}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-300">
                        {latest?.response_time_ms != null
                          ? `${latest.response_time_ms.toFixed(0)} ms`
                          : "N/A"}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-300">
                        {target.interval_seconds}s
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-400">
                        {latest
                          ? new Date(latest.checked_at).toLocaleString()
                          : "Not checked"}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end items-center gap-2">

                          <button
                            onClick={() => handleManualCheck(target)}
                            disabled={checkingId === target.id}
                            title="Check now"
                            className="p-2 rounded-lg text-cyan-400 hover:bg-cyan-500/10 disabled:opacity-50"
                          >
                            <RefreshCw
                              size={16}
                              className={
                                checkingId === target.id
                                  ? "animate-spin"
                                  : ""
                              }
                            />
                          </button>

                          <button
                            onClick={() => openEditForm(target)}
                            title="Edit target"
                            className="p-2 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-white"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(target)}
                            title="Delete target"
                            className="p-2 rounded-lg text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })}

              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* ADD / EDIT TARGET MODAL */}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">

          <div className="w-full max-w-lg bg-[#111b2e] border border-slate-700 rounded-2xl p-6">

            <div className="flex justify-between items-center mb-6">

              <div>
                <h3 className="text-xl font-semibold text-white">
                  {editingId ? "Edit Target" : "Add Monitoring Target"}
                </h3>

                <p className="text-sm text-slate-400 mt-1">
                  Configure the website you want CloudPulse to monitor.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={21} />
              </button>

            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="block text-sm text-slate-300 mb-2">
                  Target Name
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleFormChange}
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Example Website"
                  className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 text-white outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-2">
                  Website URL
                </label>

                <input
                  name="url"
                  type="url"
                  value={form.url}
                  onChange={handleFormChange}
                  required
                  placeholder="https://example.com"
                  className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 text-white outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-2">
                  Monitoring Interval
                </label>

                <select
                  name="interval_seconds"
                  value={form.interval_seconds}
                  onChange={handleFormChange}
                  className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 text-white outline-none focus:border-cyan-500"
                >
                  <option value={30}>Every 30 seconds</option>
                  <option value={60}>Every 60 seconds</option>
                  <option value={120}>Every 2 minutes</option>
                  <option value={300}>Every 5 minutes</option>
                  <option value={600}>Every 10 minutes</option>
                  <option value={1800}>Every 30 minutes</option>
                  <option value={3600}>Every 60 minutes</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-3 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-lg bg-cyan-500 text-slate-950 font-semibold hover:bg-cyan-400 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Add Target"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Monitoring;

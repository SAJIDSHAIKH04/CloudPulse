
import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Server,
  Database,
  ShieldCheck,
  Globe,
  CheckCircle2,
  XCircle,
  Info,
} from "lucide-react";
import { getHealth } from "../services/api";

function getErrorMessage(err) {
  const detail = err.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || "Validation error").join(", ");
  }

  if (typeof detail === "string") {
    return detail;
  }

  return "Backend is unavailable. Check that the API server is running.";
}

function Settings() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Manual API health check
  const checkHealth = useCallback(async (isActive = () => true) => {
    setLoading(true);
    setError("");

    try {
      const response = await getHealth();

      if (isActive()) {
        setHealth(response.data);
      }
    } catch (err) {
      if (isActive()) {
        setHealth(null);
        setError(getErrorMessage(err));
      }
    } finally {
      if (isActive()) {
        setLoading(false);
      }
    }
  }, []);

  // Initial API health check
  useEffect(() => {
    let cancelled = false;

    const fetchHealth = async () => {
      try {
        const response = await getHealth();

        if (!cancelled) {
          setHealth(response.data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setHealth(null);
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchHealth();

    return () => {
      cancelled = true;
    };
  }, []);

  const backendOnline = Boolean(health);

  const services = [
    {
      name: "FastAPI Backend",
      description: "Application API and business logic",
      icon: Server,
      status: backendOnline,
    },
    {
      name: "Database Configuration",
      description: "Database connectivity is not independently tested here",
      icon: Database,
      status: null,
    },
    {
      name: "SSRF Protection",
      description: "URL validation and public-address restrictions",
      icon: ShieldCheck,
      status: null,
    },
  ];

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Settings
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Application configuration and service health.
          </p>
        </div>

        <button
          onClick={() => checkHealth()}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Check API
        </button>
      </div>

      {/* API Connection */}
      <div className="bg-[#111b2e] border border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center">
            <Globe size={24} className="text-cyan-400" />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-white">
              API Connection
            </h3>
            <p className="text-sm text-slate-400">
              CloudPulse backend availability
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          {loading ? (
            <>
              <RefreshCw
                size={20}
                className="text-cyan-400 animate-spin"
              />
              <span className="text-slate-300">
                Checking connection...
              </span>
            </>
          ) : backendOnline ? (
            <>
              <CheckCircle2
                size={21}
                className="text-emerald-400"
              />
              <span className="text-emerald-400 font-medium">
                Backend connected
              </span>
            </>
          ) : (
            <>
              <XCircle size={21} className="text-red-400" />
              <span className="text-red-400 font-medium">
                Backend disconnected
              </span>
            </>
          )}
        </div>

        {error && (
          <p className="mt-4 text-sm text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
            {error}
          </p>
        )}

        {health && (
          <div className="mt-5">
            <p className="text-xs text-slate-500 mb-2">
              API Health Response
            </p>
            <pre className="p-4 rounded-lg bg-slate-950 text-sm text-cyan-300 overflow-x-auto">
              {JSON.stringify(health, null, 2)}
            </pre>
          </div>
        )}
      </div>

      {/* Infrastructure Services */}
      <div className="bg-[#111b2e] border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-800">
          <h3 className="text-lg font-semibold text-white">
            Infrastructure Services
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Service status based on currently available checks.
          </p>
        </div>

        <div className="divide-y divide-slate-800">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <div
                key={service.name}
                className="p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center">
                    <Icon size={19} className="text-slate-300" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      {service.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {service.description}
                    </p>
                  </div>
                </div>

                {service.status === true ? (
                  <span className="text-xs text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 size={14} />
                    Connected
                  </span>
                ) : service.status === false ? (
                  <span className="text-xs text-red-400 flex items-center gap-1">
                    <XCircle size={14} />
                    Disconnected
                  </span>
                ) : (
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Info size={14} />
                    Not verified
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Application Information */}
      <div className="bg-[#111b2e] border border-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white">
          Application Information
        </h3>

        <div className="mt-5 space-y-4">
          {[
            ["Application", "CloudPulse"],
            ["Frontend", "React + Vite"],
            ["Backend", "Python + FastAPI"],
            ["Database", "MySQL"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-4"
            >
              <span className="text-sm text-slate-400">
                {label}
              </span>
              <span className="text-sm text-white">
                {value}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default Settings;

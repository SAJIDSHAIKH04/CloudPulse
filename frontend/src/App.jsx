
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import Monitoring from "./pages/Monitoring";
import Incidents from "./pages/Incidents";
import Settings from "./pages/Settings";

const pageDetails = {
  "/": {
    title: "Overview",
    subtitle: "Monitor your infrastructure performance",
  },
  "/monitoring": {
    title: "Monitoring",
    subtitle: "Manage and monitor your websites and services",
  },
  "/incidents": {
    title: "Incidents",
    subtitle: "Track service failures and recovery events",
  },
  "/settings": {
    title: "Settings",
    subtitle: "Application configuration and service health",
  },
};

function AppLayout() {
  const location = useLocation();
  const currentPage = pageDetails[location.pathname] || pageDetails["/"];

  return (
    <div className="min-h-screen bg-[#080d18] flex">
      <Sidebar />

      <div className="flex-1 min-w-0">
        <Header
          title={currentPage.title}
          subtitle={currentPage.subtitle}
        />

        <main className="p-5 md:p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/monitoring" element={<Monitoring />} />
            <Route path="/incidents" element={<Incidents />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>

        <footer className="px-8 py-5 border-t border-slate-800 text-center text-xs text-slate-500">
          CloudPulse Infrastructure Monitoring Platform
        </footer>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;

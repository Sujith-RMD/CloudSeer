import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Onboarding from "./pages/Onboarding.jsx";
import DashboardLayout from "./components/layout/DashboardLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AnomalyDetection from "./pages/AnomalyDetection.jsx";
import Automation from "./pages/Automation.jsx";
import ResourceDetail from "./pages/ResourceDetail.jsx";
import Reports from "./pages/Reports.jsx";
import Settings from "./pages/Settings.jsx";

export default function App() {
  const [configured, setConfigured] = useState(false);

  const isSettings = window.location.pathname === "/settings";

  // Show full-screen onboarding BEFORE anything else
  if (!configured && !isSettings) {
    return <Onboarding onConnected={() => setConfigured(true)} />;
  }

  // Only show dashboard after connected
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="anomalies" element={<AnomalyDetection />} />
          <Route path="automation" element={<Automation />} />
          <Route path="resources/:id" element={<ResourceDetail />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

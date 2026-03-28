import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardLayout from "./components/layout/DashboardLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AnomalyDetection from "./pages/AnomalyDetection.jsx";
import Automation from "./pages/Automation.jsx";
import ResourceDetail from "./pages/ResourceDetail.jsx";
import Reports from "./pages/Reports.jsx";
import Settings from "./pages/Settings.jsx";

export default function App() {
  // Only show dashboard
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

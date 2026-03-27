import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import AIBrainPill from "../common/AIBrainPill.jsx";

export default function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 ml-[240px]">
        {/* Top bar */}
        <header className="sticky top-0 z-40 h-14 px-8 flex items-center justify-between bg-surface/80 backdrop-blur-lg border-b border-outline-variant/[0.08]">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="glow-dot glow-dot-live" />
              <span className="text-xs font-label text-on-surface-variant">
                Live — Polling 60s
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <AIBrainPill />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-xs font-headline font-bold text-primary">
                AR
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

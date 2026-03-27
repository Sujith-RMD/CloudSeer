import React, { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "./Sidebar.jsx";
import AIBrainPill from "../common/AIBrainPill.jsx";

export default function DashboardLayout() {
  const location = useLocation();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = currentTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  return (
    <div className="flex min-h-screen bg-surface relative">
      {/* Ambient background effects */}
      <div className="ambient-bg">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
      </div>
      <div className="grid-overlay" />
      <div className="noise-overlay" />
      <div className="scan-line" />

      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 ml-[260px] relative z-10">
        {/* Top bar — premium glassmorphism header */}
        <header className="sticky top-0 z-40 h-16 px-8 flex items-center justify-between backdrop-blur-xl border-b border-outline-variant/[0.06]"
          style={{ background: "rgba(14, 14, 16, 0.65)" }}
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <span className="glow-dot glow-dot-live" />
              <span className="text-xs font-label text-on-surface-variant tracking-wider uppercase">
                Live
              </span>
            </div>
            <div className="h-4 w-px bg-outline-variant/20" />
            <span className="text-xs font-label text-on-surface-variant/60 tracking-wider font-mono">
              {timeString} UTC
            </span>
            <div className="h-4 w-px bg-outline-variant/20" />
            <span className="text-[10px] font-label px-2 py-0.5 rounded-full bg-primary/8 text-primary/70 tracking-wider">
              POLLING 60s
            </span>
          </div>

          <div className="flex items-center gap-5">
            <AIBrainPill />

            {/* Notification bell */}
            <motion.button
              className="relative w-9 h-9 rounded-lg bg-surface-container-high/50 flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
              </svg>
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-error border-2 border-surface" />
            </motion.button>

            {/* User avatar */}
            <motion.div
              className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-headline font-bold text-primary relative overflow-hidden cursor-pointer"
              style={{
                background: "linear-gradient(135deg, rgba(133, 173, 255, 0.12), rgba(172, 138, 255, 0.08))",
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              AR
              <div className="absolute inset-0 rounded-lg"
                style={{ boxShadow: "inset 0 0 0 1px rgba(133, 173, 255, 0.15)" }}
              />
            </motion.div>
          </div>
        </header>

        {/* Page content with transition */}
        <main className="p-8 relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
              transition={{
                duration: 0.5,
                ease: [0.4, 0, 0.2, 1],
              }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

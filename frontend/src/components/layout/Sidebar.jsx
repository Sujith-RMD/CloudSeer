import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  AlertTriangle,
  Zap,
  Server,
  FileText,
  Eye,
  Settings,
  LogOut,
} from "lucide-react";

const navItems = [
  { path: "/", icon: LayoutDashboard, label: "Dashboard" },
  { path: "/anomalies", icon: AlertTriangle, label: "Anomalies" },
  { path: "/automation", icon: Zap, label: "Automation" },
  { path: "/resources/compute-cluster-alpha", icon: Server, label: "Resources" },
  { path: "/reports", icon: FileText, label: "Reports" },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside className="fixed top-0 left-0 h-screen w-[240px] bg-surface-container-low flex flex-col z-50">
      {/* Logo */}
      <div className="px-6 py-6 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-gradient-primary flex items-center justify-center">
          <Eye className="w-5 h-5 text-primary-on" />
        </div>
        <div>
          <h1 className="font-headline text-base font-bold text-on-surface tracking-tight leading-none">
            CloudSeer
          </h1>
          <span className="text-[10px] text-on-surface-variant font-label tracking-widest uppercase">
            AWS Intelligence
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 mt-2 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.path === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(item.path);
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className="block"
            >
              <motion.div
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative
                  ${
                    isActive
                      ? "bg-surface-container-high text-on-surface"
                      : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                  }
                `}
                whileHover={{ x: 2 }}
                transition={{ duration: 0.15 }}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-indicator"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-primary"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                <span className="font-body">{item.label}</span>
              </motion.div>
            </NavLink>
          );
        })}
      </nav>

      {/* Inventory badge */}
      <div className="mx-3 mb-4 p-3 card-elevated rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-label text-on-surface-variant uppercase tracking-wider">
            Inventory
          </span>
        </div>
        <div className="flex gap-2">
          {["EC2", "Lambda", "S3"].map((svc) => (
            <span
              key={svc}
              className="px-2 py-0.5 text-[11px] font-label rounded-md bg-surface-container text-on-surface-variant"
            >
              {svc}
            </span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-3 pb-4 space-y-1 border-t border-outline-variant/[0.15] pt-3">
        <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface w-full transition-colors">
          <Settings className="w-[18px] h-[18px]" />
          <span className="font-body">Settings</span>
        </button>
        <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface w-full transition-colors">
          <LogOut className="w-[18px] h-[18px]" />
          <span className="font-body">Log out</span>
        </button>
      </div>
    </aside>
  );
}

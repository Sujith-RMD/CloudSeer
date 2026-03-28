import React, { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  AlertTriangle,
  Zap,
  FileText,
  Eye,
  Settings,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { fetchMetrics } from "../../api/client.js";

const navItems = [
  { path: "/", icon: LayoutDashboard, label: "Dashboard", badge: null },
  { path: "/anomalies", icon: AlertTriangle, label: "Anomalies", badge: null },
  { path: "/automation", icon: Zap, label: "Automation", badge: null },
  { path: "/reports", icon: FileText, label: "Reports", badge: null },
];

const SERVICE_COLORS = {
  ec2: "#85adff",
  lambda: "#f59e0b",
  s3: "#10b981",
};

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [hoveredItem, setHoveredItem] = useState(null);
  const [uptime, setUptime] = useState(0);
  const [inventoryServices, setInventoryServices] = useState([
    { name: "EC2", type: "ec2", count: 1, color: SERVICE_COLORS.ec2, resourceIds: ["i-0da3659219976da09"] },
  ]);

  // Poll metrics to dynamically build inventory
  useEffect(() => {
    let alive = true;
    const loadInventory = async () => {
      try {
        const data = await fetchMetrics();
        if (!alive || !data?.resources) return;
        const byType = {};
        for (const r of data.resources) {
          const t = r.type || "ec2";
          if (!byType[t]) byType[t] = [];
          byType[t].push(r.id);
        }

        const services = [];
        if (byType.ec2) {
          services.push({
            name: "EC2",
            type: "ec2",
            count: byType.ec2.length,
            color: SERVICE_COLORS.ec2,
            resourceIds: byType.ec2,
          });
        }
        if (byType.lambda) {
          services.push({
            name: "Lambda",
            type: "lambda",
            count: byType.lambda.length,
            color: SERVICE_COLORS.lambda,
            resourceIds: byType.lambda,
          });
        }
        // Add more types here as they're supported

        if (services.length > 0) {
          setInventoryServices(services);
        }
      } catch {
        // Keep last known inventory
      }
    };
    loadInventory();
    const interval = setInterval(loadInventory, 15000);
    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setUptime((v) => v + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatUptime = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const visibleInventoryServices = inventoryServices.filter((svc) => svc.count > 0);

  return (
    <aside className="fixed top-0 left-0 h-screen w-[260px] flex flex-col z-50 overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #101012 0%, #0c0c0e 50%, #0e0e10 100%)",
      }}
    >
      {/* Sidebar glow edge */}
      <div className="sidebar-glow" />

      {/* Logo */}
      <motion.div
        className="px-6 py-6 flex items-center gap-3.5"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          className="w-10 h-10 rounded-xl flex items-center justify-center relative"
          style={{
            background: "linear-gradient(135deg, #85adff, #6e9fff)",
            boxShadow: "0 0 25px rgba(133, 173, 255, 0.3)",
          }}
          whileHover={{ scale: 1.08, rotate: 5 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <Eye className="w-5 h-5 text-[#002c66]" />
          {/* Breathing ring */}
          <motion.div
            className="absolute inset-0 rounded-xl"
            style={{ border: "2px solid rgba(133, 173, 255, 0.3)" }}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
        <div>
          <h1 className="font-headline text-[15px] font-bold text-on-surface tracking-tight leading-none">
            CloudSeer
          </h1>
          <span className="text-[9px] text-primary/60 font-label tracking-[0.2em] uppercase mt-0.5 block">
            AWS Intelligence
          </span>
        </div>
      </motion.div>

      {/* Session uptime */}
      <div className="mx-5 mb-4 px-3 py-2 rounded-lg flex items-center justify-between"
        style={{ background: "rgba(133, 173, 255, 0.04)" }}
      >
        <span className="text-[9px] font-label text-on-surface-variant/50 uppercase tracking-widest">
          Session
        </span>
        <span className="text-[11px] font-mono text-primary/60 tracking-wider">
          {formatUptime(uptime)}
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-0.5">
        <span className="text-[9px] font-label text-on-surface-variant/40 uppercase tracking-[0.22em] px-3 mb-2 block">
          Navigation
        </span>
        {navItems.map((item, idx) => {
          const isActive =
            item.path === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(item.path);
          const Icon = item.icon;

          return (
            <NavLink key={item.path} to={item.path} className="block">
              <motion.div
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all relative group ${
                  isActive
                    ? "text-on-surface"
                    : "text-on-surface-variant/70 hover:text-on-surface"
                }`}
                style={
                  isActive
                    ? {
                        background:
                          "linear-gradient(135deg, rgba(133, 173, 255, 0.08), rgba(172, 138, 255, 0.04))",
                      }
                    : {}
                }
                onMouseEnter={() => setHoveredItem(item.path)}
                onMouseLeave={() => setHoveredItem(null)}
                whileHover={{ x: 3 }}
                transition={{ duration: 0.15 }}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                // eslint-disable-next-line react/no-unknown-property
                custom={idx}
              >
                {/* Active indicator */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-indicator"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full"
                    style={{
                      background:
                        "linear-gradient(180deg, #85adff, #6e9fff)",
                      boxShadow: "0 0 10px rgba(133, 173, 255, 0.4)",
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 30,
                    }}
                  />
                )}

                {/* Icon with glow on active */}
                <div
                  className={`w-[18px] h-[18px] flex items-center justify-center flex-shrink-0 transition-all ${
                    isActive ? "text-primary" : ""
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </div>

                <span className="font-body flex-1">{item.label}</span>

                {/* Badge */}
                {item.badge && (
                  <motion.span
                    className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-error/15 text-error"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    {item.badge}
                  </motion.span>
                )}

                {/* Hover arrow */}
                <ChevronRight
                  className={`w-3.5 h-3.5 text-on-surface-variant/30 transition-all duration-200 ${
                    hoveredItem === item.path
                      ? "opacity-100 translate-x-0"
                      : "opacity-0 -translate-x-1"
                  }`}
                />
              </motion.div>
            </NavLink>
          );
        })}
      </nav>

      {/* Inventory section */}
      <div className="mx-3 mb-3">
        <div className="p-4 rounded-xl relative overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, rgba(31, 31, 34, 0.8), rgba(25, 25, 28, 0.6))",
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[9px] font-label text-on-surface-variant/50 uppercase tracking-[0.2em]">
              Live Inventory
            </span>
            <span className="glow-dot glow-dot-healthy !w-[5px] !h-[5px]" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {visibleInventoryServices.map((svc) => (
              <motion.div
                key={svc.name}
                onClick={() => navigate(`/resources/${encodeURIComponent(svc.resourceIds[0])}`)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                style={{
                  background: `${svc.color}08`,
                }}
                whileHover={{
                  background: `${svc.color}15`,
                  scale: 1.02,
                }}
              >
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: svc.color }}
                />
                <span className="text-[11px] font-label text-on-surface-variant flex-1">
                  {svc.name}
                </span>
                <span
                  className="text-[10px] font-mono font-semibold"
                  style={{ color: svc.color }}
                >
                  {svc.count}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-3 pb-4 space-y-0.5 border-t border-outline-variant/[0.08] pt-3">
        <motion.button
          onClick={() => navigate('/settings')}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] text-on-surface-variant/60 hover:bg-surface-container/50 hover:text-on-surface w-full transition-colors"
          whileHover={{ x: 2 }}
        >
          <Settings className="w-[18px] h-[18px]" />
          <span className="font-body">Settings</span>
        </motion.button>
        <motion.button
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] text-on-surface-variant/60 hover:bg-error/5 hover:text-error/80 w-full transition-colors"
          whileHover={{ x: 2 }}
        >
          <LogOut className="w-[18px] h-[18px]" />
          <span className="font-body">Log out</span>
        </motion.button>
      </div>
    </aside>
  );
}

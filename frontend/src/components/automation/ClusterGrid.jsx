import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const nodes = [
  { id: "8fa2", cpu: 72, memory: 64, status: "healthy" },
  { id: "39c1", cpu: 45, memory: 58, status: "healthy" },
  { id: "f2e9", cpu: 88, memory: 81, status: "warning" },
  { id: "spot-01", cpu: 23, memory: 34, status: "healthy" },
  { id: "aa81", cpu: 56, memory: 49, status: "healthy" },
  { id: "bc20", cpu: 34, memory: 42, status: "healthy" },
  { id: "110d", cpu: 91, memory: 87, status: "overloaded" },
  { id: "88fa", cpu: 12, memory: 22, status: "idle" },
  { id: "7e22", cpu: 67, memory: 59, status: "healthy" },
  { id: "d311", cpu: 45, memory: 51, status: "healthy" },
  { id: "cb91", cpu: 78, memory: 73, status: "warning" },
  { id: "4141", cpu: 8, memory: 15, status: "idle" },
  { id: "eeee", cpu: 52, memory: 48, status: "healthy" },
  { id: "alert", cpu: 95, memory: 92, status: "overloaded" },
];

const nodeStyles = {
  healthy: {
    borderColor: "rgba(155, 255, 206, 0.2)",
    bg: "#131315",
    barColor: "#9bffce",
    glowColor: "rgba(155, 255, 206, 0.05)",
    statusLabel: "Healthy",
  },
  warning: {
    borderColor: "rgba(133, 173, 255, 0.25)",
    bg: "#131315",
    barColor: "#85adff",
    glowColor: "rgba(133, 173, 255, 0.05)",
    statusLabel: "Warning",
  },
  overloaded: {
    borderColor: "rgba(255, 113, 108, 0.35)",
    bg: "#161315",
    barColor: "#ff716c",
    glowColor: "rgba(255, 113, 108, 0.08)",
    statusLabel: "Overloaded",
  },
  idle: {
    borderColor: "rgba(255, 255, 255, 0.06)",
    bg: "#0e0e10",
    barColor: "#767577",
    glowColor: "transparent",
    statusLabel: "Idle",
  },
};

export default function ClusterGrid() {
  const [hoveredNode, setHoveredNode] = useState(null);

  return (
    <motion.div
      className="card-base p-6 shimmer"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-headline font-bold text-on-surface">
            Live Cluster Node Visualization
          </h3>
          <p className="text-xs font-body text-on-surface-variant/50 mt-1">
            North Virginia Region (us-east-1) • Optimizing{" "}
            <span className="text-primary font-medium">{nodes.length}</span>{" "}
            Active Nodes
          </p>
        </div>
        {/* Legend */}
        <div className="flex items-center gap-4">
          {Object.entries(nodeStyles).map(([status, config]) => (
            <div key={status} className="flex items-center gap-1.5">
              <div
                className="w-2 h-2 rounded-full"
                style={{ background: config.barColor }}
              />
              <span className="text-[9px] font-label text-on-surface-variant/40 uppercase tracking-wider">
                {config.statusLabel}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2.5 mb-6">
        {nodes.map((node, i) => {
          const style = nodeStyles[node.status];
          const isHovered = hoveredNode === node.id;

          return (
            <motion.div
              key={node.id}
              className="rounded-xl p-3 cursor-pointer relative"
              style={{
                background: style.bg,
                border: `1px solid ${style.borderColor}`,
                boxShadow: isHovered
                  ? `0 0 25px ${style.glowColor}, 0 4px 16px rgba(0,0,0,0.3)`
                  : `0 0 0px ${style.glowColor}`,
              }}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: i * 0.04,
                duration: 0.35,
                ease: [0.4, 0, 0.2, 1],
              }}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
              whileHover={{ scale: 1.08, y: -4 }}
            >
              {/* Node ID */}
              <div
                className="text-[9px] font-mono mb-2.5 tracking-wider"
                style={{
                  color: isHovered ? style.barColor : "#adaaad80",
                }}
              >
                {node.id}
              </div>

              {/* CPU bar */}
              <div className="mb-1.5">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[7px] text-on-surface-variant/30 uppercase">
                    CPU
                  </span>
                  <span
                    className="text-[7px] font-mono"
                    style={{ color: `${style.barColor}80` }}
                  >
                    {node.cpu}%
                  </span>
                </div>
                <div className="w-full bg-[#0e0e10] rounded-full h-1.5">
                  <motion.div
                    className="h-1.5 rounded-full"
                    style={{
                      background: `linear-gradient(90deg, ${style.barColor}80, ${style.barColor})`,
                      boxShadow: `0 0 4px ${style.barColor}30`,
                    }}
                    initial={{ width: "0%" }}
                    animate={{ width: `${node.cpu}%` }}
                    transition={{
                      delay: 0.5 + i * 0.04,
                      duration: 0.8,
                      ease: "easeOut",
                    }}
                  />
                </div>
              </div>

              {/* Memory bar */}
              <div>
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[7px] text-on-surface-variant/30 uppercase">
                    MEM
                  </span>
                  <span
                    className="text-[7px] font-mono"
                    style={{ color: `${style.barColor}60` }}
                  >
                    {node.memory}%
                  </span>
                </div>
                <div className="w-full bg-[#0e0e10] rounded-full h-1.5">
                  <motion.div
                    className="h-1.5 rounded-full"
                    style={{
                      background: `${style.barColor}70`,
                    }}
                    initial={{ width: "0%" }}
                    animate={{ width: `${node.memory}%` }}
                    transition={{
                      delay: 0.6 + i * 0.04,
                      duration: 0.8,
                      ease: "easeOut",
                    }}
                  />
                </div>
              </div>

              {/* Overloaded pulse indicator */}
              {node.status === "overloaded" && (
                <motion.div
                  className="absolute -top-1 -right-1 w-3 h-3 rounded-full"
                  style={{
                    background: style.barColor,
                    boxShadow: `0 0 8px ${style.barColor}`,
                  }}
                  animate={{
                    scale: [1, 1.3, 1],
                    opacity: [1, 0.5, 1],
                  }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}

              {/* Tooltip on hover */}
              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    className="absolute -top-[72px] left-1/2 -translate-x-1/2 rounded-xl p-3 z-30 whitespace-nowrap"
                    style={{
                      background: "rgba(25, 25, 28, 0.95)",
                      backdropFilter: "blur(20px)",
                      border: `1px solid ${style.barColor}25`,
                      boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 15px ${style.glowColor}`,
                    }}
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                  >
                    <p className="text-[10px] font-label text-on-surface font-bold mb-1">
                      Node {node.id}
                    </p>
                    <p className="text-[9px] font-label text-on-surface-variant/60">
                      CPU: {node.cpu}% | Mem: {node.memory}%
                    </p>
                    <p
                      className="text-[9px] font-label font-semibold capitalize mt-0.5"
                      style={{ color: style.barColor }}
                    >
                      {node.status}
                    </p>
                    {/* Arrow */}
                    <div
                      className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 w-3 h-3 rotate-45"
                      style={{
                        background: "rgba(25, 25, 28, 0.95)",
                        borderBottom: `1px solid ${style.barColor}25`,
                        borderRight: `1px solid ${style.barColor}25`,
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Footer stats */}
      <div className="grid grid-cols-3 gap-6 pt-5 relative">
        <div
          className="absolute top-0 left-0 right-0 h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(133, 173, 255, 0.1), transparent)",
          }}
        />
        <div>
          <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-[0.15em] block mb-1.5">
            Reserved Capacity
          </span>
          <span className="text-sm font-headline font-bold text-on-surface">
            84.2%{" "}
            <span className="text-on-surface-variant/40 font-normal text-xs">
              Utilized
            </span>
          </span>
        </div>
        <div>
          <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-[0.15em] block mb-1.5">
            Current Instance Type
          </span>
          <span className="text-sm font-headline font-bold text-on-surface">
            m6g.2xlarge{" "}
            <span className="text-on-surface-variant/40 font-normal text-xs">
              (Mixed)
            </span>
          </span>
        </div>
        <div>
          <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-[0.15em] block mb-1.5">
            Next Auto-Scale
          </span>
          <span className="text-sm font-headline font-bold text-primary text-glow-primary">
            T+ 14:02 mins
          </span>
        </div>
      </div>
    </motion.div>
  );
}

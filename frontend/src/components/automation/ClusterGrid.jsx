import React, { useState } from "react";
import { motion } from "framer-motion";

const nodes = [
  { id: "8fa2", cpu: 72, mem: 64, status: "healthy" },
  { id: "39c1", cpu: 45, mem: 58, status: "healthy" },
  { id: "f2e9", cpu: 88, mem: 81, status: "warning" },
  { id: "spot-01", cpu: 23, mem: 34, status: "healthy" },
  { id: "aa81", cpu: 56, mem: 49, status: "healthy" },
  { id: "bc20", cpu: 34, mem: 42, status: "healthy" },
  { id: "110d", cpu: 91, mem: 87, status: "overloaded" },
  { id: "88fa", cpu: 12, mem: 22, status: "idle" },
  { id: "7e22", cpu: 67, mem: 59, status: "healthy" },
  { id: "d311", cpu: 45, mem: 51, status: "healthy" },
  { id: "cb91", cpu: 78, mem: 73, status: "warning" },
  { id: "4141", cpu: 8, mem: 15, status: "idle" },
  { id: "eeee", cpu: 52, mem: 48, status: "healthy" },
  { id: "alert", cpu: 95, mem: 92, status: "overloaded" },
];

const statusColors = {
  healthy: { border: "border-tertiary/30", bar: "bg-tertiary", glow: "" },
  warning: { border: "border-primary/30", bar: "bg-primary", glow: "" },
  overloaded: { border: "border-error/30", bar: "bg-error", glow: "shadow-glow-error" },
  idle: { border: "border-on-surface-variant/20", bar: "bg-on-surface-variant", glow: "" },
};

export default function ClusterGrid() {
  const [hoveredNode, setHoveredNode] = useState(null);

  return (
    <div className="card-base p-6">
      <div className="mb-4">
        <h3 className="text-base font-headline font-bold text-on-surface">
          Live Cluster Node Visualization
        </h3>
        <p className="text-xs font-body text-on-surface-variant mt-1">
          North Virginia Region (us-east-1) • Optimizing {nodes.length} Active Nodes
        </p>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-6">
        {nodes.map((node, i) => {
          const colors = statusColors[node.status];
          return (
            <motion.div
              key={node.id}
              className={`relative p-2.5 rounded-lg bg-surface-container cursor-pointer border ${colors.border} ${colors.glow} transition-all`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03, duration: 0.3 }}
              whileHover={{ scale: 1.08, zIndex: 10 }}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
            >
              <span className="text-[9px] font-label text-on-surface-variant block mb-2 truncate">
                ID: {node.id}
              </span>

              {/* CPU bar */}
              <div className="mb-1">
                <div className="w-full h-1 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className={`h-full rounded-full ${colors.bar}`}
                    style={{ width: `${node.cpu}%` }}
                  />
                </div>
              </div>

              {/* Memory bar */}
              <div>
                <div className="w-full h-1 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className={`h-full rounded-full ${colors.bar} opacity-60`}
                    style={{ width: `${node.mem}%` }}
                  />
                </div>
              </div>

              {/* Tooltip on hover */}
              {hoveredNode === node.id && (
                <motion.div
                  className="absolute -top-16 left-1/2 -translate-x-1/2 glass rounded-lg p-2 ghost-border z-20 whitespace-nowrap"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <p className="text-[10px] font-label text-on-surface font-semibold">
                    {node.id}
                  </p>
                  <p className="text-[9px] font-label text-on-surface-variant">
                    CPU: {node.cpu}% | Mem: {node.mem}%
                  </p>
                  <p className="text-[9px] font-label capitalize" style={{
                    color: node.status === "healthy" ? "#9bffce"
                      : node.status === "warning" ? "#85adff"
                      : node.status === "overloaded" ? "#ff716c"
                      : "#adaaad"
                  }}>
                    {node.status}
                  </p>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Footer stats */}
      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-outline-variant/[0.1]">
        <div>
          <span className="text-[11px] font-label text-on-surface-variant uppercase tracking-wider block mb-1">
            Reserved Capacity
          </span>
          <span className="text-sm font-headline font-bold text-on-surface">
            84.2% <span className="text-on-surface-variant font-normal">Utilized</span>
          </span>
        </div>
        <div>
          <span className="text-[11px] font-label text-on-surface-variant uppercase tracking-wider block mb-1">
            Current Instance Type
          </span>
          <span className="text-sm font-headline font-bold text-on-surface">
            m6g.2xlarge <span className="text-on-surface-variant font-normal">(Mixed)</span>
          </span>
        </div>
        <div>
          <span className="text-[11px] font-label text-on-surface-variant uppercase tracking-wider block mb-1">
            Next Auto-Scale
          </span>
          <span className="text-sm font-headline font-bold text-primary">
            T+ 14:02 mins
          </span>
        </div>
      </div>
    </div>
  );
}

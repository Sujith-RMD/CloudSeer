import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

function AnimatedNumber({ value, decimals = 0, duration = 1200 }) {
  const [display, setDisplay] = useState("0");
  const ref = useRef(null);
  const startedFor = useRef(null);

  useEffect(() => {
    if (startedFor.current === value) return;

    const numericValue = parseFloat(String(value).replace(/,/g, ""));
    if (isNaN(numericValue)) {
      setDisplay(value);
      return;
    }

    startedFor.current = value;
    const start = performance.now();

    const animate = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = numericValue * eased;

      if (decimals > 0) {
        setDisplay(current.toFixed(decimals));
      } else {
        setDisplay(Math.round(current).toLocaleString());
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Ensure final value is exactly correct
        if (decimals > 0) {
          setDisplay(numericValue.toFixed(decimals));
        } else {
          setDisplay(Math.round(numericValue).toLocaleString());
        }
      }
    };

    requestAnimationFrame(animate);
  }, [value, decimals, duration]);

  return <span ref={ref}>{display}</span>;
}

export default function MetricCard({
  label,
  value,
  prefix,
  suffix,
  trend,
  trendLabel,
  icon: Icon,
  glowColor = "primary",
}) {
  const glowMap = {
    primary:
      "shadow-glow-primary hover:shadow-glow-primary-strong",
    tertiary:
      "shadow-glow-tertiary hover:shadow-glow-tertiary-strong",
    error: "shadow-glow-error hover:shadow-glow-error-strong",
  };

  const orbColors = {
    primary: "#85adff",
    tertiary: "#9bffce",
    error: "#ff716c",
  };

  const trendColor = trend > 0 ? "text-[#ff716c]" : "text-[#9bffce]";
  const isDecimal = String(value).includes(".");
  const decimals = isDecimal ? String(value).split(".")[1]?.length || 0 : 0;

  return (
    <motion.div
      className={`bg-[#131315] rounded-xl p-6 transition-all duration-300 shimmer
        ${glowMap[glowColor]} relative overflow-hidden cursor-default group`}
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ y: -4 }}
    >
      {/* Gradient border on hover */}
      <div
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          padding: "1px",
          background: `linear-gradient(135deg, ${orbColors[glowColor]}30, transparent 50%, ${orbColors[glowColor]}15)`,
          WebkitMask:
            "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />

      {/* Top row: label + icon */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] font-medium tracking-widest uppercase text-[#adaaad]">
          {label}
        </span>
        {Icon && (
          <motion.div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: `${orbColors[glowColor]}10` }}
            whileHover={{ scale: 1.1, rotate: 10 }}
          >
            <Icon
              className="w-4 h-4 transition-colors"
              style={{ color: `${orbColors[glowColor]}80` }}
            />
          </motion.div>
        )}
      </div>

      {/* Value with counting animation */}
      <div className="flex items-baseline gap-1 mb-3">
        {prefix && (
          <span className="text-lg font-bold text-[#767577]">{prefix}</span>
        )}
        <span className="text-3xl font-bold tracking-tight text-[#f9f5f8] counter-value">
          <AnimatedNumber value={value} decimals={decimals} />
        </span>
        {suffix && (
          <span className="text-sm text-[#adaaad] ml-1">{suffix}</span>
        )}
      </div>

      {/* Trend */}
      {trendLabel && (
        <motion.div
          className={`flex items-center gap-1.5 text-xs ${trendColor}`}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6, duration: 0.3 }}
        >
          <motion.span
            animate={{ y: trend > 0 ? [0, -2, 0] : [0, 2, 0] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {trend > 0 ? "↑" : "↓"}
          </motion.span>
          <span className="font-medium">{trendLabel}</span>
        </motion.div>
      )}

      {/* Animated background orb */}
      <motion.div
        className="absolute -bottom-6 -right-6 w-28 h-28 rounded-full opacity-[0.06] blur-2xl pointer-events-none"
        style={{ background: orbColors[glowColor] }}
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.06, 0.1, 0.06],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Top-left subtle glow line */}
      <div
        className="absolute top-0 left-0 w-12 h-[1px] opacity-20 rounded-full"
        style={{
          background: `linear-gradient(90deg, ${orbColors[glowColor]}, transparent)`,
        }}
      />
    </motion.div>
  );
}

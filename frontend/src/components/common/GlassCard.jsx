import React from "react";
import { motion } from "framer-motion";

export default function GlassCard({
  children,
  className = "",
  light = false,
  animate = true,
  ...props
}) {
  const Component = animate ? motion.div : "div";
  const animProps = animate
    ? {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.4 },
      }
    : {};

  return (
    <Component
      className={`${light ? "glass-light" : "glass"} rounded-xl p-6 ${className}`}
      {...animProps}
      {...props}
    >
      {children}
    </Component>
  );
}

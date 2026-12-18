"use client";

import { motion, useReducedMotion } from "motion/react";

export function HeroMotion({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="hero-visual"
      initial={reduce ? false : { opacity: 0.92, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.45 }}
    >
      {children}
    </motion.div>
  );
}

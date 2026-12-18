"use client";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import type { ComponentProps } from "react";
export function MagneticButton({ children, className, onPointerMove, onPointerLeave, ...props }: ComponentProps<typeof motion.button>) {
  const ref = useRef<HTMLButtonElement>(null); const reduce = useReducedMotion();
  const x = useMotionValue(0); const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18 }); const springY = useSpring(y, { stiffness: 260, damping: 18 });
  return <motion.button ref={ref} className={className} style={reduce ? undefined : { x: springX, y: springY }}
    onPointerMove={(event) => { if (!reduce && ref.current) { const rect = ref.current.getBoundingClientRect(); x.set((event.clientX - rect.left - rect.width / 2) * 0.12); y.set((event.clientY - rect.top - rect.height / 2) * 0.12); } onPointerMove?.(event); }}
    onPointerLeave={(event) => { x.set(0); y.set(0); onPointerLeave?.(event); }}
    whileTap={reduce ? undefined : { scale: .98 }} transition={{ type: "spring", stiffness: 350, damping: 20 }} {...props}>{children}</motion.button>;
}

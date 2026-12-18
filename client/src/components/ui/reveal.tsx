"use client";
import { motion, useReducedMotion } from "framer-motion";
import type { ComponentProps } from "react";
export function Reveal({ children, className, delay = 0, ...props }: ComponentProps<typeof motion.div> & { delay?: number }) {
  const reduce = useReducedMotion();
  return <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }} {...props}>{children}</motion.div>;
}
export function RevealGroup({ children, className, ...props }: ComponentProps<typeof motion.div>) {
  const reduce = useReducedMotion();
  return <motion.div className={className} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15 }} variants={{ hidden: {}, visible: { transition: { staggerChildren: reduce ? 0 : 0.12 } } }} {...props}>{children}</motion.div>;
}
export function RevealItem({ children, className, ...props }: ComponentProps<typeof motion.div>) {
  const reduce = useReducedMotion();
  return <motion.div className={className} variants={{ hidden: { opacity: 0, y: reduce ? 0 : 18 }, visible: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.55 } } }} {...props}>{children}</motion.div>;
}

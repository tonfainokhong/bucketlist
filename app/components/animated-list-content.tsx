"use client";

import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import {
  staggerContainer,
  fadeSlideUp,
  reducedMotionFade,
  easeOut,
  spring,
} from "@/lib/motion";

export function AnimatedListContent({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const variants = reduced ? { hidden: {}, visible: {} } : staggerContainer;

  return (
    <motion.div variants={variants} initial="hidden" animate="visible">
      {children}
    </motion.div>
  );
}

export function AnimatedMasthead({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      style={style}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={reduced ? { duration: 0.1 } : spring}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedItem({
  children,
  className,
  itemKey,
}: {
  children: ReactNode;
  className?: string;
  itemKey: string;
}) {
  const reduced = useReducedMotion();
  const variants = reduced ? reducedMotionFade : fadeSlideUp;

  return (
    <motion.div
      variants={variants}
      exit={
        reduced
          ? { opacity: 0, transition: { duration: 0.1 } }
          : {
              opacity: 0,
              height: 0,
              marginTop: 0,
              marginBottom: 0,
              paddingTop: 0,
              paddingBottom: 0,
              overflow: "hidden",
              transition: { duration: 0.25, ease: easeOut },
            }
      }
      layout
      layoutId={`item-${itemKey}`}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedItemList({ children }: { children: ReactNode }) {
  return <AnimatePresence mode="popLayout">{children}</AnimatePresence>;
}

export function AnimatedProgressBar({
  pct,
  color,
}: {
  pct: number;
  color: string;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className="h-full rounded-full"
      style={{ backgroundColor: color }}
      initial={{ width: "0%" }}
      animate={{ width: `${pct}%` }}
      transition={reduced ? { duration: 0.1 } : spring}
    />
  );
}

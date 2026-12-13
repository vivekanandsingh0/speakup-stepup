'use client';

import { motion, MotionConfig } from 'motion/react';
import React from 'react';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function TricksMotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function RevealBlock({
  children,
  className,
  delay = 0,
  y = 20
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.6, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function InteractiveCardSurface({
  children,
  className
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

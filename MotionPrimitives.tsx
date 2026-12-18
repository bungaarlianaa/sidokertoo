import type { ReactNode } from 'react';
import { motion } from 'motion/react';

const SMOOTH_EASE = [0.16, 1, 0.3, 1] as const;

interface SmoothRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}

export function SmoothReveal({
  children,
  delay = 0,
  className = '',
  y = 14,
}: SmoothRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.44, delay, ease: SMOOTH_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SmoothHeroItemProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function SmoothHeroItem({
  children,
  delay = 0,
  className = '',
}: SmoothHeroItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay, ease: SMOOTH_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

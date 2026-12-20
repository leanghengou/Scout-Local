'use client';

import type { ReactNode } from 'react';
import { motion } from 'motion/react';

// Fades a block in while moving it up a little. `index` staggers the blocks: each one starts 250ms after the last.
export default function FadeUp({
  index,
  className,
  children,
}: {
  index: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: index * 0.25 }}
    >
      {children}
    </motion.div>
  );
}

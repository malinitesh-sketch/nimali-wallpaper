'use client';

import { motion } from 'framer-motion';

export default function LoadingSkeleton({ height = 200 }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="rounded-2xl overflow-hidden"
      style={{ height }}
    >
      <div 
        className="w-full h-full skeleton"
        style={{ height: '100%' }}
      />
    </motion.div>
  );
}

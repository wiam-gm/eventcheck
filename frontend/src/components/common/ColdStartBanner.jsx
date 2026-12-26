import { useContext } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Server } from 'lucide-react';
import { ServerStatusContext } from '../../context/ServerStatusContext';

export function ColdStartBanner() {
  const { isWakingUp } = useContext(ServerStatusContext);

  return (
    <AnimatePresence>
      {isWakingUp && (
        <motion.div
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed top-4 left-1/2 z-[95] flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-navy/15 bg-navy px-4 py-2 text-xs font-medium text-cream-light shadow-[var(--shadow-navy)]"
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-pink" />
          <Server className="h-3.5 w-3.5 text-pink" />
          <span>Waking up the EventCheck server… first request may take ~20–30s.</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Zap } from 'lucide-react';

export interface TransitionTarget {
  label: string;
}

interface WorkspaceTransitionProps {
  target: TransitionTarget | null;
  reducedMotion: boolean;
}

export const WorkspaceTransition: React.FC<WorkspaceTransitionProps> = ({
  target,
  reducedMotion,
}) => {
  return (
    <AnimatePresence>
      {target && (
        <motion.div
          key="workspace-transition"
          role="status"
          aria-live="polite"
          aria-label={`Opening ${target.label}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.08 : 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-md"
        >
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.02, y: -6 }}
            transition={{ duration: reducedMotion ? 0.08 : 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-4 px-8 py-7 text-center"
          >
            <div className="w-12 h-12 rounded-xl bg-slate-900 dark:bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <Zap className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <div className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 font-display">
                WattWise
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Opening {target.label}…
              </p>
            </div>

            <div className="w-44 h-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: reducedMotion ? 0.08 : 0.58,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full bg-blue-600 dark:bg-blue-400"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import { useEffect } from 'react';
import { useUi } from '@/stores/uiStore';

export const Toast = () => {
  const toast = useUi((s) => s.toast);
  const dismiss = useUi((s) => s.dismissToast);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(dismiss, 3200);
    return () => clearTimeout(t);
  }, [toast, dismiss]);
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex justify-center px-4 md:bottom-8"
      aria-live="polite"
      role="status"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex items-center gap-3 rounded-full border border-champagne/40 bg-[#1b1714]/95 px-5 py-3 text-sm shadow-2xl backdrop-blur"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-champagne text-obsidian">
              <Check size={14} />
            </span>
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

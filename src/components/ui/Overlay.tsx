import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useLockBody } from '@/hooks/useLockBody';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Visually hide the title (still announced to screen readers) */
  hideTitle?: boolean;
  variant?: 'drawer' | 'dialog' | 'fullscreen' | 'sheet';
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  labelledBy?: string;
  testId?: string;
}

const panelMotion = {
  drawer: { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } },
  sheet: { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } },
  dialog: {
    initial: { opacity: 0, y: 24, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 16, scale: 0.98 },
  },
  fullscreen: { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } },
};

const panelClass = {
  drawer: 'ml-auto h-full w-full max-w-[440px] border-l border-bronze-border',
  sheet: 'mt-auto max-h-[92svh] w-full rounded-t-xl border-t border-bronze-border',
  dialog:
    'm-auto max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-3xl rounded-md border border-bronze-border',
  fullscreen: 'h-full w-full',
};

/** Accessible modal/drawer shell: focus trap, Escape to close, scroll lock, animated. */
export const Overlay = ({
  open,
  onClose,
  title,
  hideTitle,
  variant = 'dialog',
  children,
  footer,
  className = '',
  testId,
}: Props) => {
  useLockBody(open);
  const ref = useFocusTrap<HTMLDivElement>(open, onClose);
  const m = panelMotion[variant];
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex" data-testid={testId}>
          <motion.div
            className="absolute inset-0 bg-black/65 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`relative z-10 flex flex-col overflow-hidden bg-[#171411] text-ivory shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)] ${panelClass[variant]} ${className}`}
            initial={m.initial}
            animate={m.animate}
            exit={m.exit}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className={`flex items-center justify-between gap-4 px-6 pb-3 pt-5 ${hideTitle ? 'absolute right-0 top-0 z-10' : 'border-b border-bronze-border/60'}`}
            >
              <h2 className={hideTitle ? 'sr-only' : 'font-display text-2xl font-normal'}>{title}</h2>
              <button
                type="button"
                className="icon-btn h-10 w-10 bg-obsidian/40"
                onClick={onClose}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
            {footer && (
              <div className="border-t border-bronze-border/60 bg-[#14110f] px-6 py-5">{footer}</div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

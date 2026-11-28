import { Copy } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { WhatsAppIcon } from '@/components/ui/Icons';
import { track } from '@/lib/analytics';
import { buildWhatsAppUrl, copyToClipboard } from '@/utils/whatsapp';

interface Props {
  message: string;
  children?: ReactNode;
  source: string;
  className?: string;
  /** Show a "Copy order details" fallback link below */
  withCopy?: boolean;
  disabled?: boolean;
  testId?: string;
}

/**
 * Order on WhatsApp — a real link (works with middle-click, long-press and blocked popups)
 * to https://wa.me/<number>?text=<encoded message>.
 */
export const WhatsAppOrderLink = ({
  message,
  children = 'Order on WhatsApp',
  source,
  className = 'btn-whatsapp w-full',
  withCopy,
  disabled,
  testId,
}: Props) => {
  const [copied, setCopied] = useState(false);
  const href = buildWhatsAppUrl(message);
  return (
    <div className="w-full">
      <a
        href={disabled ? undefined : href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${className} ${disabled ? 'pointer-events-none opacity-50' : ''}`}
        aria-disabled={disabled || undefined}
        data-testid={testId}
        onClick={() => track('whatsapp_order_click', { source })}
      >
        <WhatsAppIcon className="text-whatsapp" />
        {children}
      </a>
      {withCopy && !disabled && (
        <button
          type="button"
          className="mx-auto mt-2 flex items-center gap-1.5 text-[0.72rem] text-taupe underline-offset-4 transition-colors hover:text-gold hover:underline"
          onClick={async () => {
            const ok = await copyToClipboard(message);
            setCopied(ok);
            setTimeout(() => setCopied(false), 2400);
          }}
        >
          <Copy size={12} aria-hidden />
          <span aria-live="polite">
            {copied
              ? 'Order details copied — paste them into WhatsApp'
              : 'WhatsApp not opening? Copy order details'}
          </span>
        </button>
      )}
    </div>
  );
};

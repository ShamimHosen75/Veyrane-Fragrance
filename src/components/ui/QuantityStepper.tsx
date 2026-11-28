import { Minus, Plus } from 'lucide-react';
import { MAX_QUANTITY, MIN_QUANTITY } from '@/utils/pricing';

interface Props {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  size?: 'sm' | 'md';
}

export const QuantityStepper = ({ value, onChange, label = 'Quantity', size = 'md' }: Props) => {
  const h = size === 'sm' ? 'h-9' : 'h-12';
  const w = size === 'sm' ? 'w-9' : 'w-12';
  return (
    <div
      className={`inline-flex ${h} items-stretch rounded-[3px] border border-bronze-border`}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        className={`${w} flex items-center justify-center text-ivory/80 transition-colors hover:text-gold disabled:opacity-30`}
        onClick={() => onChange(value - 1)}
        disabled={value <= MIN_QUANTITY}
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        <Minus size={14} />
      </button>
      <output
        className="tabular flex min-w-[2.5rem] items-center justify-center border-x border-bronze-border text-sm"
        aria-live="polite"
        aria-label={label}
      >
        {value}
      </output>
      <button
        type="button"
        className={`${w} flex items-center justify-center text-ivory/80 transition-colors hover:text-gold disabled:opacity-30`}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QUANTITY}
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        <Plus size={14} />
      </button>
    </div>
  );
};

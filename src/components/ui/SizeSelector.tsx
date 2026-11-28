import type { ProductVariant } from '@/types';

interface Props {
  variants: ProductVariant[];
  value: string;
  onChange: (variantId: string) => void;
  name: string;
  compact?: boolean;
}

/** Radio-group of the sizes configured for a product. */
export const SizeSelector = ({ variants, value, onChange, name, compact }: Props) => (
  <div role="radiogroup" aria-label="Size" className="flex flex-wrap gap-2">
    {variants.map((v) => {
      const checked = v.id === value;
      return (
        <label
          key={v.id}
          className={`relative cursor-pointer select-none rounded-[3px] border text-center transition-all duration-300 ease-luxe has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${
            compact ? 'px-3 py-1.5 text-xs' : 'min-w-[84px] px-4 py-2.5 text-sm'
          } ${checked ? 'border-champagne bg-champagne/15 text-gold' : 'border-bronze-border text-ivory/75 hover:border-champagne/60'} ${
            !v.available ? 'cursor-not-allowed opacity-40 line-through' : ''
          }`}
        >
          <input
            type="radio"
            className="sr-only"
            name={name}
            value={v.id}
            checked={checked}
            disabled={!v.available}
            onChange={() => onChange(v.id)}
          />
          <span className="tabular font-medium">{v.sizeMl}ml</span>
        </label>
      );
    })}
  </div>
);

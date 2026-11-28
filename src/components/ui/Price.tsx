import { formatPrice } from '@/utils/format';

interface Props {
  amount: number;
  compareAt?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Price = ({ amount, compareAt, className = '', size = 'md' }: Props) => {
  const sz = size === 'lg' ? 'text-3xl md:text-4xl' : size === 'sm' ? 'text-sm' : 'text-lg';
  return (
    <span className={`inline-flex items-baseline gap-2.5 ${className}`}>
      <span className={`tabular font-display font-medium ${sz}`} data-testid="price">
        {formatPrice(amount)}
      </span>
      {compareAt !== undefined && compareAt > amount && (
        <s className="tabular text-sm text-taupe/70" aria-label={`Was ${formatPrice(compareAt)}`}>
          {formatPrice(compareAt)}
        </s>
      )}
    </span>
  );
};

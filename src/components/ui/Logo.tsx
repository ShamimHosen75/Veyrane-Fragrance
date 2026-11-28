import { brand } from '@/config/brand';

interface Props {
  className?: string;
  variant?: 'full' | 'emblem';
  eager?: boolean;
}

export const Logo = ({ className = '', variant = 'full', eager }: Props) =>
  variant === 'emblem' ? (
    <img
      src={brand.logo.emblem}
      width={177}
      height={256}
      alt={brand.name}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  ) : (
    <img
      srcSet={`${brand.logo.fullSmall} 480w, ${brand.logo.full} 960w`}
      sizes="(max-width: 768px) 140px, 190px"
      src={brand.logo.fullSmall}
      width={480}
      height={166}
      alt={brand.name}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );

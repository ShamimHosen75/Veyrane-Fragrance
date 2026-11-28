import type { Product } from '@/types';

interface Props {
  product: Product;
  className?: string;
  eager?: boolean;
  sizes?: string;
}

/** Studio render of the product (generated from the same 3D bottle; see scripts/render-products.cjs). */
export const ProductImage = ({
  product,
  className = '',
  eager,
  sizes = '(max-width: 768px) 70vw, 420px',
}: Props) => {
  const small = product.image.replace('.webp', '-480.webp');
  return (
    <img
      src={product.image}
      srcSet={`${small} 480w, ${product.image} 960w`}
      sizes={sizes}
      width={960}
      height={1200}
      alt={product.imageAlt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
      draggable={false}
    />
  );
};

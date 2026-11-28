import type { ReactNode } from 'react';

interface Props {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: 'left' | 'center';
  id?: string;
  className?: string;
}

export const SectionHeading = ({ eyebrow, title, intro, align = 'left', id, className = '' }: Props) => (
  <header
    className={`${align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'} ${className}`}
    data-reveal
  >
    <p
      className="eyebrow mb-5 flex items-center gap-3 data-[center=true]:justify-center"
      data-center={align === 'center'}
    >
      <span className="inline-block h-px w-8 bg-champagne/70" aria-hidden />
      {eyebrow}
    </p>
    <h2 id={id} className="display-lg">
      {title}
    </h2>
    {intro && (
      <p className="body-lg mt-6 max-w-2xl data-[center=true]:mx-auto" data-center={align === 'center'}>
        {intro}
      </p>
    )}
  </header>
);

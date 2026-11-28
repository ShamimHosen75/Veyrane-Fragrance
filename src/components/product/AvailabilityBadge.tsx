import type { Availability } from '@/types';

const MAP: Record<Availability, { label: string; dot: string }> = {
  'in-stock': { label: 'Available', dot: 'bg-[#7fbf8a]' },
  limited: { label: 'Limited availability', dot: 'bg-champagne' },
  'pre-order': { label: 'Pre-order', dot: 'bg-[#8fb3d9]' },
  'out-of-stock': { label: 'Currently unavailable', dot: 'bg-[#c0606f]' },
};

export const AvailabilityBadge = ({ availability }: { availability: Availability }) => {
  const m = MAP[availability];
  return (
    <span className="chip whitespace-nowrap border-bronze-border/80 text-[0.64rem] max-sm:gap-1.5 max-sm:px-2.5 max-sm:text-[0.52rem] max-sm:tracking-wide">
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${m.dot}`} aria-hidden />
      {m.label}
    </span>
  );
};

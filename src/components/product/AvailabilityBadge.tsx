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
    <span className="chip border-bronze-border/80 text-[0.64rem]">
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} aria-hidden />
      {m.label}
    </span>
  );
};

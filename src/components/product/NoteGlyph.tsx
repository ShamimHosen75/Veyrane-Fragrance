import type { IngredientKind } from '@/utils/ingredients';

const P: Record<IngredientKind, JSX.Element> = {
  flower: (
    <g>
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="32" cy="19" rx="8" ry="13" transform={`rotate(${r} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="4" />
    </g>
  ),
  'white-flower': (
    <g>
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <path
          key={r}
          d="M32 32 C 27 22, 29 12, 32 8 C 35 12, 37 22, 32 32Z"
          transform={`rotate(${r} 32 32)`}
        />
      ))}
      <circle cx="32" cy="32" r="2.5" />
    </g>
  ),
  wood: (
    <g>
      <path d="M10 26 L50 18 L54 30 L14 38 Z" />
      <path d="M14 38 L18 48 L56 40 L54 30" />
      <path d="M20 29 L44 24 M22 34 L46 29" />
    </g>
  ),
  citrus: (
    <g>
      <circle cx="32" cy="32" r="20" />
      <circle cx="32" cy="32" r="16" />
      {[0, 45, 90, 135].map((r) => (
        <path key={r} d="M32 16 L32 48" transform={`rotate(${r} 32 32)`} />
      ))}
    </g>
  ),
  vanilla: (
    <g>
      <path d="M14 50 C 22 34, 34 20, 50 12" />
      <path d="M18 52 C 26 36, 38 22, 54 15" />
      <path d="M44 14 C 48 22, 52 26, 58 26" />
    </g>
  ),
  resin: (
    <g>
      <path d="M32 10 L48 24 L42 50 L22 50 L16 24 Z" />
      <path d="M16 24 L32 30 L48 24 M32 30 L32 50 M32 10 L32 30" />
    </g>
  ),
  musk: (
    <g>
      <path d="M16 40 C 10 40, 10 30, 18 30 C 18 22, 30 20, 33 27 C 37 20, 50 22, 48 32 C 56 32, 56 42, 48 42 Z" />
      <path d="M22 48 L42 48" />
    </g>
  ),
  spice: (
    <g>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
        <path key={r} d="M32 32 L28 16 L32 10 L36 16 Z" transform={`rotate(${r} 32 32)`} />
      ))}
    </g>
  ),
  green: (
    <g>
      <path d="M14 50 C 14 26, 30 12, 52 12 C 52 34, 38 50, 14 50 Z" />
      <path d="M14 50 L44 20 M26 38 L26 28 M34 30 L40 30" />
    </g>
  ),
  marine: (
    <g>
      <path d="M8 26 C 16 20, 24 32, 32 26 C 40 20, 48 32, 56 26" />
      <path d="M8 36 C 16 30, 24 42, 32 36 C 40 30, 48 42, 56 36" />
      <path d="M8 46 C 16 40, 24 52, 32 46 C 40 40, 48 52, 56 46" />
    </g>
  ),
  fruit: (
    <g>
      <circle cx="22" cy="44" r="9" />
      <circle cx="42" cy="46" r="9" />
      <path d="M22 35 C 26 22, 34 14, 42 12 M42 37 C 40 26, 40 18, 42 12" />
    </g>
  ),
  leather: (
    <g>
      <path d="M14 16 C 24 12, 40 12, 50 16 C 54 28, 54 38, 50 48 C 40 52, 24 52, 14 48 C 10 38, 10 28, 14 16 Z" />
      <path
        d="M18 20 C 26 17, 38 17, 46 20 C 49 30, 49 36, 46 44 C 38 47, 26 47, 18 44 C 15 36, 15 30, 18 20 Z"
        strokeDasharray="2 3"
      />
    </g>
  ),
};

export const NoteGlyph = ({ kind, className = '' }: { kind: IngredientKind; className?: string }) => (
  <svg
    viewBox="0 0 64 64"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinejoin="round"
    strokeLinecap="round"
    aria-hidden
  >
    {P[kind]}
  </svg>
);

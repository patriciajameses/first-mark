import type { ReactNode } from 'react';

/**
 * Photorealistic matte round wooden/walnut pushpin (matching real bulletin boards).
 */
export function WoodPushpin({
  className = '',
  tone = 'walnut',
}: {
  className?: string;
  tone?: 'walnut' | 'oak' | 'brass';
}) {
  const fills =
    tone === 'oak'
      ? { hi: '#d6b084', mid: '#a87c4f', lo: '#6d4c2d' }
      : tone === 'brass'
        ? { hi: '#f2de9b', mid: '#c4a259', lo: '#7d6229' }
        : { hi: '#b18158', mid: '#7d5434', lo: '#472d19' };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 28"
      className={`pointer-events-none select-none overflow-visible ${className}`}
    >
      <defs>
        <radialGradient id={`woodPin-${tone}`} cx="36%" cy="30%" r="68%">
          <stop offset="0%" stopColor={fills.hi} />
          <stop offset="56%" stopColor={fills.mid} />
          <stop offset="100%" stopColor={fills.lo} />
        </radialGradient>
        <filter id={`woodPinShadow-${tone}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>
      {/* Realistic directional cast shadow on paper */}
      <ellipse
        cx="16.5"
        cy="17"
        rx="8.2"
        ry="7.4"
        fill="rgba(30, 14, 4, 0.36)"
        filter={`url(#woodPinShadow-${tone})`}
      />
      {/* Matte wooden cylindrical rim */}
      <circle cx="13" cy="13.8" r="8.2" fill={fills.lo} />
      {/* Top turned disc */}
      <circle cx="13" cy="12.6" r="7.8" fill={`url(#woodPin-${tone})`} />
      {/* Subtle grain sheen */}
      <path
        d="M8.5 9.8 C10.4 7.8 14.5 7.6 16.8 9"
        stroke="rgba(255,248,232,0.34)"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/**
 * Real photographed shiny silver chrome bulldog clip with pearl cabochon center.
 */
export function PearlBulldogClip({ className = '' }: { className?: string }) {
  return (
    <img
      src="/pinboard/pearl-clip.webp"
      alt=""
      aria-hidden="true"
      className={`pointer-events-none select-none object-contain ${className}`}
      style={{
        filter:
          'drop-shadow(0 3px 3px rgba(32, 16, 4, 0.34)) drop-shadow(2px 9px 12px rgba(24, 12, 4, 0.3))',
      }}
    />
  );
}

/**
 * Translucent crinkled masking tape strip.
 */
export function MaskingTape({
  className = '',
  angle = -4,
}: {
  className?: string;
  angle?: number;
}) {
  return (
    <span
      aria-hidden="true"
      className={`cork-tape pointer-events-none block h-[18px] w-[60px] select-none ${className}`}
      style={{ transform: `rotate(${angle}deg)` }}
    />
  );
}

/**
 * Real photographed torn spiral-bound ruled cream notebook sheet held at top
 * by the silver-and-pearl bulldog clip (just like the user's references).
 */
export function RealNotebookSheet({
  children,
  className = '',
  showClip = true,
  tilt = -1.2,
}: {
  children: ReactNode;
  className?: string;
  showClip?: boolean;
  tilt?: number;
}) {
  return (
    <div
      className={`relative mx-auto ${className}`}
      style={{
        transform: `rotate(${tilt}deg)`,
        filter:
          'drop-shadow(1px 3px 3px rgba(34, 18, 6, 0.25)) drop-shadow(5px 14px 20px rgba(28, 14, 4, 0.32))',
      }}
    >
      {showClip && (
        <div className="pointer-events-none relative z-20 -mb-11 flex justify-center sm:-mb-12">
          <PearlBulldogClip className="h-[68px] w-[74px] sm:h-[78px] sm:w-[86px]" />
        </div>
      )}

      <div className="relative overflow-hidden rounded-[2px]">
        {/* Real photographed spiral-bound lined cream paper texture */}
        <img
          src="/pinboard/notebook-sheet.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-top"
        />
        <div className="relative z-10 px-6 pb-6 pt-12 text-[#1e1916] sm:px-9 sm:pb-7 sm:pt-14">
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * Decorative studio flat-lay sticker / pressed flower prop from the user's references.
 */
export function CollageProp({
  src,
  alt = '',
  className = '',
  tilt = 0,
}: {
  src: string;
  alt?: string;
  className?: string;
  tilt?: number;
}) {
  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={alt === '' ? true : undefined}
      loading="lazy"
      className={`cork-sticker-shadow pointer-events-none select-none object-contain ${className}`}
      style={{ transform: `rotate(${tilt}deg)` }}
    />
  );
}

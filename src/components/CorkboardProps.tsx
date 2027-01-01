import type { ReactNode } from 'react';

/**
 * Glossy 3D red thumbtack SVG with cast directional shadow onto paper/cork.
 */
export function RedPushpin({
  className = '',
  tilt = -8,
}: {
  className?: string;
  tilt?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 44 48"
      className={`pointer-events-none select-none overflow-visible ${className}`}
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      <defs>
        <radialGradient id="pinHead" cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#ff6b63" />
          <stop offset="32%" stopColor="#e32222" />
          <stop offset="78%" stopColor="#a60f14" />
          <stop offset="100%" stopColor="#69070a" />
        </radialGradient>
        <radialGradient id="pinCollar" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#ef3432" />
          <stop offset="55%" stopColor="#b81318" />
          <stop offset="100%" stopColor="#6d080b" />
        </radialGradient>
        <filter id="pinBlur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>

      {/* Soft cast shadow slanted bottom-right */}
      <ellipse
        cx="27"
        cy="34"
        rx="11"
        ry="5.5"
        fill="rgba(34, 16, 6, 0.38)"
        transform="rotate(24 27 34)"
        filter="url(#pinBlur)"
      />
      <line
        x1="21"
        y1="30"
        x2="31"
        y2="41"
        stroke="rgba(34, 16, 6, 0.25)"
        strokeWidth="2.2"
        strokeLinecap="round"
        filter="url(#pinBlur)"
      />

      {/* Tiny steel needle entering paper */}
      <line
        x1="21"
        y1="26"
        x2="21.5"
        y2="34.5"
        stroke="#8d9399"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="20.7"
        y1="26"
        x2="21"
        y2="32.5"
        stroke="#e5e9ed"
        strokeWidth="0.7"
        strokeLinecap="round"
      />

      {/* Flared base skirt */}
      <ellipse cx="21" cy="24.5" rx="9.5" ry="5.5" fill="url(#pinCollar)" />
      {/* Plastic waist */}
      <path d="M16 23 L17.6 15.5 L24.4 15.5 L26 23 Z" fill="#b31217" />
      <path d="M17 22.5 L18.2 15.8 L20.4 15.8 L19.8 22.5 Z" fill="#f04a44" opacity="0.5" />
      {/* Glossy top dome */}
      <ellipse cx="21" cy="13.5" rx="11" ry="8.5" fill="url(#pinHead)" />
      {/* Curved specular sheen */}
      <path
        d="M14.2 10.6 C16 7.5 21 6.8 24.8 8.3"
        stroke="rgba(255,255,255,0.68)"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="15.8" cy="12.5" r="1.4" fill="rgba(255,255,255,0.52)" />
    </svg>
  );
}

/**
 * Matte-black metal binder clip with shiny wire handles, with an optional red pushpin
 * pinned straight through its upper loop like a real studio bulletin board.
 */
export function BinderClip({
  withPushpin = true,
  className = '',
}: {
  withPushpin?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative mx-auto select-none ${className}`}
      style={{ width: 84, height: withPushpin ? 86 : 64 }}
    >
      {withPushpin && (
        <div className="absolute -top-3 left-1/2 z-20 w-10 -translate-x-1/2">
          <RedPushpin tilt={-4} className="w-10" />
        </div>
      )}

      <svg
        viewBox="0 0 88 76"
        className={`absolute bottom-0 left-0 h-[72px] w-[84px] overflow-visible ${
          withPushpin ? 'z-10' : ''
        }`}
      >
        <defs>
          <linearGradient id="clipBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#353230" />
            <stop offset="28%" stopColor="#1e1c1a" />
            <stop offset="86%" stopColor="#100f0e" />
            <stop offset="100%" stopColor="#262321" />
          </linearGradient>
          <linearGradient id="wireMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f4f6f8" />
            <stop offset="45%" stopColor="#9aa1a8" />
            <stop offset="100%" stopColor="#4f5459" />
          </linearGradient>
          <filter id="clipShadow" x="-20%" y="-20%" width="140%" height="150%">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
        </defs>

        {/* Drop shadow onto the torn sheet */}
        <path
          d="M14 44 L74 44 L77 74 L11 74 Z"
          fill="rgba(34, 18, 6, 0.34)"
          transform="translate(3, 5)"
          filter="url(#clipShadow)"
        />

        {/* Back wire loop */}
        <path
          d="M27 42 C24 24 26 8 44 8 C62 8 64 24 61 42"
          fill="none"
          stroke="url(#wireMetal)"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        {/* Front wire loop slightly wider */}
        <path
          d="M22 43 C21 28 31 12 44 12 C57 12 67 28 66 43"
          fill="none"
          stroke="#cfd4d9"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M22 43 C21 28 31 12 44 12 C57 12 67 28 66 43"
          fill="none"
          stroke="#6b7178"
          strokeWidth="1"
          strokeLinecap="round"
          transform="translate(0, 1)"
        />

        {/* Matte black clip trapezoid body */}
        <path
          d="M16 40 L72 40 L76 68 L12 68 Z"
          fill="url(#clipBody)"
          stroke="#0b0a09"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {/* Top metal highlight ridge */}
        <line
          x1="17"
          y1="42"
          x2="71"
          y2="42"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.4"
        />
        {/* Rolled bottom lip */}
        <rect
          x="10.5"
          y="64"
          width="67"
          height="5.5"
          rx="2.6"
          fill="#22201e"
          stroke="#0e0d0c"
          strokeWidth="0.9"
        />
        <line
          x1="13"
          y1="65.6"
          x2="75"
          y2="65.6"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="1"
        />
        {/* Little side chrome hinge dots */}
        <circle cx="19" cy="40" r="2.2" fill="#9ea5ac" />
        <circle cx="69" cy="40" r="2.2" fill="#9ea5ac" />
      </svg>
    </div>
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
      className={`cork-tape pointer-events-none block h-[18px] w-[62px] select-none ${className}`}
      style={{ transform: `rotate(${angle}deg)` }}
    />
  );
}

/**
 * Spiral-torn notebook sheet header/panel with real punched spiral holes on top
 * (letting the corkboard peek through!) and a ragged hand-torn bottom edge.
 */
export function SpiralTornSheet({
  children,
  className = '',
  showBinderClip = true,
  tilt = -0.7,
}: {
  children: ReactNode;
  className?: string;
  showBinderClip?: boolean;
  tilt?: number;
}) {
  return (
    <div
      className={`cork-sheet-shadow relative mx-auto ${className}`}
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      {showBinderClip && (
        <div className="relative z-20 -mb-7 flex justify-center">
          <BinderClip withPushpin />
        </div>
      )}

      {/* Perforated spiral-torn top edge SVG — cork shows cleanly through the holes */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 26"
        preserveAspectRatio="none"
        className="relative z-10 block h-[22px] w-full"
      >
        <path
          fill="#faf6ee"
          d="M0,26 L0,10 Q10,6 18,11 L20,16 A8,8 0 1,0 36,16 L36,9 Q48,7 58,10 L60,16 A8,8 0 1,0 76,16 L78,8 Q92,5 102,10 L102,16 A8,8 0 1,0 118,16 L120,10 Q132,7 142,10 L144,16 A8,8 0 1,0 160,16 L162,7 Q174,5 186,10 L186,16 A8,8 0 1,0 202,16 L204,10 Q218,7 228,11 L228,16 A8,8 0 1,0 244,16 L246,8 Q260,5 270,10 L270,16 A8,8 0 1,0 286,16 L288,10 Q300,7 312,9 L312,16 A8,8 0 1,0 328,16 L330,8 Q344,5 354,10 L354,16 A8,8 0 1,0 370,16 L372,10 Q384,6 396,10 L396,16 A8,8 0 1,0 412,16 L414,7 Q428,5 438,10 L438,16 A8,8 0 1,0 454,16 L456,10 Q468,7 480,10 L480,16 A8,8 0 1,0 496,16 L498,8 Q512,5 522,10 L522,16 A8,8 0 1,0 538,16 L540,10 Q552,7 564,10 L564,16 A8,8 0 1,0 580,16 L582,8 Q594,5 606,10 L606,16 A8,8 0 1,0 622,16 L624,10 Q636,7 648,10 L648,16 A8,8 0 1,0 664,16 L666,8 Q678,5 690,10 L690,16 A8,8 0 1,0 706,16 L708,10 Q720,7 732,10 L732,16 A8,8 0 1,0 748,16 L750,8 Q764,5 774,10 L774,16 A8,8 0 1,0 790,16 L792,9 L800,11 L800,26 Z"
        />
        {/* Subtle brown torn-paper lip edge */}
        <path
          fill="none"
          stroke="rgba(160, 128, 92, 0.35)"
          strokeWidth="1.2"
          d="M0,10 Q10,6 18,11 L20,16 A8,8 0 1,0 36,16 L36,9 Q48,7 58,10 L60,16 A8,8 0 1,0 76,16 L78,8 Q92,5 102,10 L102,16 A8,8 0 1,0 118,16 L120,10 Q132,7 142,10 L144,16 A8,8 0 1,0 160,16 L162,7 Q174,5 186,10 L186,16 A8,8 0 1,0 202,16 L204,10 Q218,7 228,11 L228,16 A8,8 0 1,0 244,16 L246,8 Q260,5 270,10 L270,16 A8,8 0 1,0 286,16 L288,10 Q300,7 312,9 L312,16 A8,8 0 1,0 328,16 L330,8 Q344,5 354,10 L354,16 A8,8 0 1,0 370,16 L372,10 Q384,6 396,10 L396,16 A8,8 0 1,0 412,16 L414,7 Q428,5 438,10 L438,16 A8,8 0 1,0 454,16 L456,10 Q468,7 480,10 L480,16 A8,8 0 1,0 496,16 L498,8 Q512,5 522,10 L522,16 A8,8 0 1,0 538,16 L540,10 Q552,7 564,10 L564,16 A8,8 0 1,0 580,16 L582,8 Q594,5 606,10 L606,16 A8,8 0 1,0 622,16 L624,10 Q636,7 648,10 L648,16 A8,8 0 1,0 664,16 L666,8 Q678,5 690,10 L690,16 A8,8 0 1,0 706,16 L708,10 Q720,7 732,10 L732,16 A8,8 0 1,0 748,16 L750,8 Q764,5 774,10 L774,16 A8,8 0 1,0 790,16 L792,9 L800,11"
        />
      </svg>

      {/* Main cream notebook sheet body */}
      <div
        className="relative -mt-px px-5 pb-4 pt-3 sm:px-8 sm:pb-5 sm:pt-4"
        style={{
          background: 'linear-gradient(176deg, #faf6ee 0%, #f4eee2 70%, #ede5d6 100%)',
          color: '#1e1916',
        }}
      >
        {children}
      </div>

      {/* Organic hand-torn deckled bottom edge */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 24"
        preserveAspectRatio="none"
        className="relative -mt-px block h-[16px] w-full"
      >
        <path
          fill="#ede5d6"
          d="M0,0 L800,0 L800,8 Q776,14 748,9 T694,14 T640,8 T580,16 T520,10 T462,15 T402,11 T340,17 T282,9 T224,16 T166,11 T108,18 T54,10 T0,14 Z"
        />
      </svg>
    </div>
  );
}

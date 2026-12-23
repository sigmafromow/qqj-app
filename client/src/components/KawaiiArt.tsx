import type { CSSProperties } from 'react';

interface SvgProps {
  className?: string;
  style?: CSSProperties;
}

/**
 * Large flowing ribbon bow used in the sky header (top-left) and cloud footer (left pink, right blue).
 */
export function FlowingBowSvg({
  variant = 'pink',
  flip = false,
  className,
  style,
}: SvgProps & { variant?: 'pink' | 'blue'; flip?: boolean }) {
  const palette =
    variant === 'pink'
      ? {
          fillMain: '#ffc2da',
          fillLight: '#ffdbe9',
          fillShade: '#f69dc1',
          stroke: '#d3729a',
        }
      : {
          fillMain: '#b5defc',
          fillLight: '#d8eeff',
          fillShade: '#8ec7f5',
          stroke: '#689dc9',
        };

  return (
    <svg
      viewBox="0 0 210 115"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        ...style,
        transform: `${flip ? 'scaleX(-1) ' : ''}${style?.transform ?? ''}`.trim() || undefined,
      }}
      aria-hidden="true"
    >
      {/* Left flowing ribbon tail */}
      <path
        d="M88 53 C68 68, 52 88, 30 84 C18 82, 12 88, 6 98 L16 105 L21 95 C38 100, 58 92, 76 74 C85 65, 92 58, 96 54 Z"
        fill={palette.fillMain}
        stroke={palette.stroke}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Right flowing ribbon tail */}
      <path
        d="M108 50 C130 62, 148 76, 172 68 C184 64, 194 69, 203 79 L194 86 L188 77 C170 84, 148 80, 126 67 C117 61, 110 56, 104 52 Z"
        fill={palette.fillMain}
        stroke={palette.stroke}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Left bow loop */}
      <path
        d="M95 44 C82 22, 54 12, 43 26 C34 38, 41 60, 62 63 C77 65, 89 55, 96 48 Z"
        fill={palette.fillMain}
        stroke={palette.stroke}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M52 30 C61 23, 76 28, 87 41"
        stroke={palette.fillLight}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M88 47 C76 47, 66 51, 58 55"
        stroke={palette.stroke}
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {/* Right bow loop */}
      <path
        d="M105 43 C114 18, 141 7, 154 20 C164 30, 159 53, 139 58 C124 62, 111 53, 104 47 Z"
        fill={palette.fillMain}
        stroke={palette.stroke}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M145 22 C136 17, 122 23, 112 38"
        stroke={palette.fillLight}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M111 45 C122 44, 133 46, 141 50"
        stroke={palette.stroke}
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {/* Center knot */}
      <rect
        x="89"
        y="35"
        width="21"
        height="22"
        rx="8"
        transform="rotate(-8 99 46)"
        fill={palette.fillShade}
        stroke={palette.stroke}
        strokeWidth="2.5"
      />
      <path
        d="M94 40 C97 38, 101 38, 104 40"
        stroke={palette.fillLight}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Compact decorative bow inside the pink wishlist header banner.
 */
export function CompactBowSvg({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="0 0 92 78"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {/* Ribbon tails */}
      <path
        d="M41 39 L24 67 L33 63 L39 71 L47 43 Z"
        fill="#f9a8c9"
        stroke="#d66d98"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M50 39 L67 66 L59 62 L54 70 L45 43 Z"
        fill="#f9a8c9"
        stroke="#d66d98"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Left loop */}
      <path
        d="M43 34 C34 15, 13 11, 9 25 C5 38, 17 50, 32 47 C38 46, 42 41, 44 38 Z"
        fill="#ffb8d4"
        stroke="#d66d98"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path d="M38 37 C30 37, 23 39, 18 42" stroke="#d66d98" strokeWidth="1.8" strokeLinecap="round" />
      {/* Right loop */}
      <path
        d="M49 34 C58 14, 79 11, 83 25 C87 38, 75 50, 60 47 C54 46, 50 41, 48 38 Z"
        fill="#ffb8d4"
        stroke="#d66d98"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path d="M54 37 C62 37, 69 39, 74 42" stroke="#d66d98" strokeWidth="1.8" strokeLinecap="round" />
      {/* Knot */}
      <rect
        x="38"
        y="27"
        width="16"
        height="17"
        rx="6"
        fill="#f596bd"
        stroke="#d66d98"
        strokeWidth="2.3"
      />
    </svg>
  );
}

/**
 * Cute pastel pink shopping basket icon for the Wishlist badge.
 */
export function BasketIconSvg({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path d="M13 15 L16.5 7.5" stroke="#d45689" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M23 15 L19.5 7.5" stroke="#d45689" strokeWidth="2.4" strokeLinecap="round" />
      <rect
        x="5"
        y="14"
        width="26"
        height="4.5"
        rx="2.2"
        fill="#ff9ec5"
        stroke="#cc5283"
        strokeWidth="2"
      />
      <path
        d="M8 18.5 H28 L25.5 28.5 C25.2 29.7 24.1 30.5 22.9 30.5 H13.1 C11.9 30.5 10.8 29.7 10.5 28.5 L8 18.5 Z"
        fill="#ffc1da"
        stroke="#cc5283"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <line x1="14" y1="21.5" x2="14.7" y2="27" stroke="#cc5283" strokeWidth="2" strokeLinecap="round" />
      <line x1="18" y1="21.5" x2="18" y2="27" stroke="#cc5283" strokeWidth="2" strokeLinecap="round" />
      <line x1="22" y1="21.5" x2="21.3" y2="27" stroke="#cc5283" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Cute pastel blue & pink camera icon for the Photo of the Day badge.
 */
export function CameraBadgeIconSvg({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <rect x="8.5" y="8" width="5" height="3" rx="1.2" fill="#ffb8d4" stroke="#6293bf" strokeWidth="1.7" />
      <path
        d="M19 10.5 L20.8 7.8 H26.5 L28 10.5 Z"
        fill="#d5ecfd"
        stroke="#6293bf"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <rect
        x="5"
        y="10.5"
        width="26"
        height="18.5"
        rx="4"
        fill="#a7d8fa"
        stroke="#6293bf"
        strokeWidth="2"
      />
      <path
        d="M5 14.5 C5 12.3 6.8 10.5 9 10.5 H27 C29.2 10.5 31 12.3 31 14.5 V16.5 H5 V14.5 Z"
        fill="#ffc4dc"
        stroke="#6293bf"
        strokeWidth="2"
      />
      <circle cx="18" cy="20.2" r="6.2" fill="#f5faff" stroke="#6293bf" strokeWidth="2" />
      <circle cx="18" cy="20.2" r="3.6" fill="#7cb9ea" stroke="#5789b8" strokeWidth="1.6" />
      <circle cx="16.8" cy="19" r="1.1" fill="#ffffff" />
      <circle cx="26.8" cy="13.6" r="1.3" fill="#fff3b0" stroke="#6293bf" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Large kawaii camera resting on a fluffy cloud with sparkles (for Photo Dropzone).
 */
export function CameraOnCloudSvg({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="0 0 130 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M27 63 C19 63, 15 55, 21 49 C22 40, 32 36, 39 40 C45 32, 59 31, 66 38 C74 32, 88 35, 92 44 C101 44, 108 51, 105 59 C110 64, 106 74, 97 74 C93 79, 82 80, 76 76 C70 81, 57 81, 51 76 C44 80, 33 78, 30 73 C22 73, 19 66, 27 63 Z"
        fill="#ffffff"
        stroke="#7eb4e0"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path
        d="M31 69 C37 74, 46 74, 51 70 C57 75, 69 75, 76 70 C82 74, 92 73, 96 68"
        stroke="#cde7fb"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      <g transform="translate(36, 17) rotate(-3 28 24)">
        <rect x="8" y="6" width="9" height="5" rx="2" fill="#ffb8d4" stroke="#6293bf" strokeWidth="2" />
        <path
          d="M28 10 L31 5.5 H42 L45 10 Z"
          fill="#dff0fe"
          stroke="#6293bf"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect
          x="3"
          y="10"
          width="50"
          height="34"
          rx="7"
          fill="#a6d7fa"
          stroke="#6293bf"
          strokeWidth="2.2"
        />
        <path
          d="M3 17 C3 13.1 6.1 10 10 10 H46 C49.9 10 53 13.1 53 17 V21 H3 V17 Z"
          fill="#ffc4dc"
          stroke="#6293bf"
          strokeWidth="2.2"
        />
        <circle cx="28" cy="28" r="11" fill="#ffffff" stroke="#6293bf" strokeWidth="2.2" />
        <circle cx="28" cy="28" r="7" fill="#7fbbed" stroke="#588ab8" strokeWidth="1.8" />
        <circle cx="25.8" cy="25.8" r="2.1" fill="#ffffff" />
        <circle cx="45" cy="15.5" r="2.2" fill="#fff2a6" stroke="#6293bf" strokeWidth="1.5" />
      </g>

      <path
        d="M35 58 C40 52, 50 52, 55 57 C61 51, 73 51, 78 57 C84 53, 93 56, 94 62"
        fill="#ffffff"
      />
      <path
        d="M35 58 C40 52, 50 52, 55 57 C61 51, 73 51, 78 57 C84 53, 93 56, 94 62"
        stroke="#7eb4e0"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M98 11 L100.5 17.5 L107 20 L100.5 22.5 L98 29 L95.5 22.5 L89 20 L95.5 17.5 Z"
        fill="#ffe680"
        stroke="#cca247"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M110 27 L111.4 30.6 L115 32 L111.4 33.4 L110 37 L108.6 33.4 L105 32 L108.6 30.6 Z"
        fill="#ffe680"
        stroke="#cca247"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M23 30 L24.5 33.5 L28 35 L24.5 36.5 L23 40 L21.5 36.5 L18 35 L21.5 33.5 Z"
        fill="#a4d4fa"
      />
    </svg>
  );
}

/**
 * Cute cloud + crescent moon + tiny sparkles for the Wishlist empty state.
 */
export function CloudMoonEmptySvg({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="0 0 92 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M11 35 C6 35, 4 29, 9 26 C9 20, 16 17, 21 20 C25 16, 34 17, 36 23 C41 23, 44 28, 41 33 C40 35, 37 36, 34 36 H13 C12 36, 11.5 35.5, 11 35 Z"
        fill="#ffffff"
        stroke="#82b6e2"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M52 10 L53 13 L56 14 L53 15 L52 18 L51 15 L48 14 L51 13 Z" fill="#7fb7e5" />
      <path d="M59 19 L59.8 21.2 L62 22 L59.8 22.8 L59 25 L58.2 22.8 L56 22 L58.2 21.2 Z" fill="#7fb7e5" />
      <path
        d="M71 9 C78 13, 81 23, 77 31 C73 39, 63 43, 55 39 C63 39, 69 34, 71 26 C73 19, 71 13, 66 9 C67.8 8.7, 69.5 8.7, 71 9 Z"
        fill="#ffea85"
        stroke="#cca349"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Cute twin clouds + golden sparkles + pink heart for the Photo empty state.
 */
export function CloudsHeartEmptySvg({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="0 0 112 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M17 11 L18.7 15.3 L23 17 L18.7 18.7 L17 23 L15.3 18.7 L11 17 L15.3 15.3 Z"
        fill="#ffe680"
        stroke="#cca247"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M91 12 L92.3 15.2 L95.5 16.5 L92.3 17.8 L91 21 L89.7 17.8 L86.5 16.5 L89.7 15.2 Z"
        fill="#ffe680"
        stroke="#cca247"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M36 33 C30 33, 28 26, 33 23 C34 16, 42 13, 48 16 C53 11, 64 12, 68 19 C74 19, 78 25, 74 30 C72 33, 69 34, 65 34 H38 C37 34, 36.5 33.5, 36 33 Z"
        fill="#ffffff"
        stroke="#82b6e2"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M14 45 C10 45, 9 40, 12 38 C13 34, 18 32, 22 34 C25 31, 31 32, 33 36 C37 36, 39 40, 36 43 C35 44.5, 33 45, 31 45 H14 Z"
        fill="#ffffff"
        stroke="#82b6e2"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M87 38 C87 35.2, 83.2 33.8, 81.2 36.4 C79.2 33.8, 75.4 35.2, 75.4 38 C75.4 41.6, 81.2 45.2, 81.2 45.2 C81.2 45.2, 87 41.6, 87 38 Z"
        fill="#ffb5d2"
        stroke="#cc7094"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Small puffy decorative cloud for floating background margins & banners.
 */
export function FloatingCloudSvg({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="0 0 84 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M18 38 C10 38, 7 29, 14 25 C15 16, 25 12, 33 16 C39 9, 53 10, 58 19 C66 19, 72 26, 67 34 C65 37, 61 38, 56 38 H18 Z"
        fill="#ffffff"
        stroke="#89bce6"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path d="M20 34 H56" stroke="#dff0fd" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Cute rounded 5-point pastel star.
 */
export function PastelStarSvg({
  color = 'yellow',
  className,
  style,
}: SvgProps & { color?: 'yellow' | 'pink' | 'blue' }) {
  const map = {
    yellow: { fill: '#ffe885', stroke: '#c9a34b' },
    pink: { fill: '#ffb7d5', stroke: '#cf7499' },
    blue: { fill: '#b6defc', stroke: '#74a8d6' },
  }[color];

  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M14 3.2 L17.1 9.6 L24.1 10.6 L19 15.5 L20.2 22.5 L14 19.2 L7.8 22.5 L9 15.5 L3.9 10.6 L10.9 9.6 Z"
        fill={map.fill}
        stroke={map.stroke}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Cute pastel pink heart decoration.
 */
export function PastelHeartSvg({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="0 0 26 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M22.5 8.2 C22.5 4.6, 17.5 3, 13 7.3 C8.5 3, 3.5 4.6, 3.5 8.2 C3.5 13.8, 13 19.8, 13 19.8 C13 19.8, 22.5 13.8, 22.5 8.2 Z"
        fill="#ffb7d5"
        stroke="#cc7297"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * 4-point sparkle star.
 */
export function SparkleSvg({
  color = '#ffffff',
  className,
  style,
}: SvgProps & { color?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} style={style} aria-hidden="true">
      <path
        d="M10 1 L12.2 7.8 L19 10 L12.2 12.2 L10 19 L7.8 12.2 L1 10 L7.8 7.8 Z"
        fill={color}
      />
    </svg>
  );
}

/* ---------- Form Input Prefix Mini-Icons ---------- */

export function KawaiiHeartIcon({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M17 7.2 C17 4.4, 13.2 3.2, 10 6.5 C6.8 3.2, 3 4.4, 3 7.2 C3 11.5, 10 16, 10 16 C10 16, 17 11.5, 17 7.2 Z"
        fill="#ffaccb"
        stroke="#d46892"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KawaiiLinkIcon({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M7.6 12.4 L12.4 7.6" stroke="#d46892" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M8.6 14.3 L6.8 16.1 C5.5 17.4 3.4 17.4 2.1 16.1 C0.8 14.8 0.8 12.7 2.1 11.4 L3.9 9.6"
        stroke="#d46892"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M11.4 5.7 L13.2 3.9 C14.5 2.6 16.6 2.6 17.9 3.9 C19.2 5.2 19.2 7.3 17.9 8.6 L16.1 10.4"
        stroke="#d46892"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function KawaiiTicketIcon({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M2.5 6.5 C2.5 5.7 3.2 5 4 5 H16 C16.8 5 17.5 5.7 17.5 6.5 V8.2 C16.4 8.2 15.6 9 15.6 10 C15.6 11 16.4 11.8 17.5 11.8 V13.5 C17.5 14.3 16.8 15 16 15 H4 C3.2 15 2.5 14.3 2.5 13.5 V11.8 C3.6 11.8 4.4 11 4.4 10 C4.4 9 3.6 8.2 2.5 8.2 V6.5 Z"
        fill="#ffc4dc"
        stroke="#d46892"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KawaiiNoteIcon({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M11.5 4.5 H5.5 C4.4 4.5 3.5 5.4 3.5 6.5 V14.5 C3.5 15.6 4.4 16.5 5.5 16.5 H13.5 C14.6 16.5 15.5 15.6 15.5 14.5 V8.5"
        stroke="#d46892"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M13.8 3.2 L16.8 6.2 L10.2 12.8 L6.8 13.2 L7.2 9.8 L13.8 3.2 Z"
        fill="#ffc4dc"
        stroke="#d46892"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------- Full-Width Scalloped Header Cloud Border ---------- */

export function HeaderCloudWave() {
  return (
    <div className="sky-cloud-floor" aria-hidden="true">
      {/* Left billowing cloud bank with stars & heart */}
      <svg
        className="sky-cloud-corner sky-cloud-corner-left"
        viewBox="0 0 230 115"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M-10 100 V30 C6 20, 32 24, 42 42 C56 35, 78 43, 84 60 C100 54, 121 62, 126 78 C142 73, 160 80, 166 93 C182 88, 198 94, 206 102 H-10 Z"
          fill="#ffffff"
        />
        <path
          d="M-6 29 C10 21, 33 26, 42 43 C56 36, 78 44, 84 61 C100 55, 121 63, 126 79 C142 74, 160 81, 166 94"
          stroke="#9dc8ec"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Pink 4-point sparkle on far left puff */}
        <path
          d="M21 48 L23.2 54.5 L29.5 56.8 L23.2 59 L21 65.5 L18.8 59 L12.5 56.8 L18.8 54.5 Z"
          fill="#ffa8cb"
        />
        {/* Baby-blue 5-point star */}
        <g transform="translate(47, 56) scale(0.75)">
          <path
            d="M14 3.2 L17.1 9.6 L24.1 10.6 L19 15.5 L20.2 22.5 L14 19.2 L7.8 22.5 L9 15.5 L3.9 10.6 L10.9 9.6 Z"
            fill="#b6defc"
            stroke="#74a8d6"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
        {/* Cute pink heart */}
        <g transform="translate(94, 67) scale(0.76)">
          <path
            d="M22.5 8.2 C22.5 4.6, 17.5 3, 13 7.3 C8.5 3, 3.5 4.6, 3.5 8.2 C3.5 13.8, 13 19.8, 13 19.8 C13 19.8, 22.5 13.8, 22.5 8.2 Z"
            fill="#ffb7d5"
            stroke="#cc7297"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      </svg>

      {/* Right billowing cloud bank with stars & sparkles */}
      <svg
        className="sky-cloud-corner sky-cloud-corner-right"
        viewBox="0 0 230 115"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M240 100 V26 C220 18, 196 25, 188 43 C172 36, 150 45, 145 62 C128 57, 108 66, 103 80 C87 75, 69 82, 63 94 H240 Z"
          fill="#ffffff"
        />
        <path
          d="M236 25 C217 19, 195 26, 188 43 C172 36, 150 45, 145 62 C128 57, 108 66, 103 80 C87 75, 69 82, 63 94"
          stroke="#9dc8ec"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Golden 4-point sparkle on far right */}
        <path
          d="M204 45 L206.3 52 L213.5 54.3 L206.3 56.6 L204 63.5 L201.7 56.6 L194.5 54.3 L201.7 52 Z"
          fill="#ffe680"
        />
        {/* Pink 5-point star */}
        <g transform="translate(166, 58) scale(0.78)">
          <path
            d="M14 3.2 L17.1 9.6 L24.1 10.6 L19 15.5 L20.2 22.5 L14 19.2 L7.8 22.5 L9 15.5 L3.9 10.6 L10.9 9.6 Z"
            fill="#ffb7d5"
            stroke="#cf7499"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
        {/* Small yellow dot/star */}
        <circle cx="131" cy="75" r="3.5" fill="#ffe680" />
      </svg>

      {/* Seamless repeating scalloped cloud floor across 100% viewport width */}
      <svg className="sky-cloud-repeat" width="100%" height="44" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="header-scallop-pattern" x="0" y="0" width="76" height="44" patternUnits="userSpaceOnUse">
            {/* Top cloud puffs */}
            <path
              d="M0 15 Q19 2 38 15 Q57 2 76 15 L76 24 L0 24 Z"
              fill="#ffffff"
            />
            <path
              d="M0 15 Q19 2 38 15 Q57 2 76 15"
              fill="none"
              stroke="#a2ccf0"
              strokeWidth="1.8"
            />
            {/* Bottom scalloped cloud overhang */}
            <path
              d="M0 20 L76 20 L76 24 Q57 41 38 25 Q19 41 0 24 Z"
              fill="#ffffff"
            />
            <path
              d="M0 24 Q19 41 38 25 Q57 41 76 24"
              fill="none"
              stroke="#85b8e4"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          </pattern>
        </defs>
        <rect width="100%" height="44" fill="url(#header-scallop-pattern)" />
      </svg>
    </div>
  );
}

/* ---------- Floating Background Margin Decorations ---------- */

export function FloatingMarginDecor() {
  return (
    <div className="floating-decor-layer" aria-hidden="true">
      <PastelStarSvg color="yellow" className="f-item f-left-1" />
      <FloatingCloudSvg className="f-item f-left-2" />
      <PastelStarSvg color="blue" className="f-item f-left-3" />
      <PastelHeartSvg className="f-item f-left-4" />
      <SparkleSvg color="#ffffff" className="f-item f-left-5" />

      <FloatingCloudSvg className="f-item f-right-1" />
      <PastelHeartSvg className="f-item f-right-2" />
      <PastelStarSvg color="pink" className="f-item f-right-3" />
      <PastelStarSvg color="yellow" className="f-item f-right-4" />
    </div>
  );
}

/* ---------- Bottom Cloud & Twin Bows Footer ---------- */

export function CloudFooterBanner() {
  return (
    <footer className="cloud-footer">
      {/* Repeating outer white cloud scallops across full width */}
      <svg
        className="footer-cloud-repeat"
        width="100%"
        height="88"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <pattern id="footer-scallop-pattern" x="0" y="0" width="84" height="88" patternUnits="userSpaceOnUse">
            <path
              d="M0 32 Q21 10 42 30 Q63 10 84 32 L84 88 L0 88 Z"
              fill="#ffffff"
            />
            <path
              d="M0 32 Q21 10 42 30 Q63 10 84 32"
              fill="none"
              stroke="#85b8e4"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          </pattern>
        </defs>
        <rect width="100%" height="88" fill="url(#footer-scallop-pattern)" />
      </svg>

      <div className="cloud-footer-stage">
        {/* Soft blush inner cloud cushion */}
        <div className="cloud-footer-cushion">
          <FlowingBowSvg variant="pink" className="footer-bow footer-bow-left" />

          <div className="footer-center-note">
            <PastelStarSvg color="yellow" className="footer-mini-star" />
            <span className="footer-love-text">Made with love ♡</span>
            <PastelHeartSvg className="footer-mini-heart" />
          </div>

          <FlowingBowSvg variant="blue" flip className="footer-bow footer-bow-right" />
        </div>
      </div>
    </footer>
  );
}

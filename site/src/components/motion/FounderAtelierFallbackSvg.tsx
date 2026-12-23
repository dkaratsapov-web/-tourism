/**
 * Лёгкий SVG-запасной вариант армиллярных орбит для мобильных,
 * reduced-motion и fallback при сбое WebGL (без импорта Three.js в главный бандл).
 */
export function FounderAtelierFallbackSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 900 900"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <circle cx="520" cy="440" r="350" stroke="#E6C18A" strokeOpacity="0.24" strokeWidth="1.2" />
      <ellipse
        cx="520"
        cy="440"
        rx="295"
        ry="152"
        transform="rotate(-24 520 440)"
        stroke="#4CA9CF"
        strokeOpacity="0.22"
        strokeWidth="1.1"
      />
      <ellipse
        cx="520"
        cy="440"
        rx="240"
        ry="98"
        transform="rotate(32 520 440)"
        stroke="#E6C18A"
        strokeOpacity="0.14"
        strokeWidth="1"
        strokeDasharray="4 10"
      />
      <circle
        cx="520"
        cy="440"
        r="406"
        stroke="#C7D8EC"
        strokeOpacity="0.14"
        strokeWidth="6"
        strokeDasharray="1.5 34"
      />
      <path
        d="M270 315 C410 185, 625 190, 745 365"
        stroke="#F7E3BE"
        strokeOpacity="0.26"
        strokeWidth="1.2"
      />
      <circle cx="270" cy="315" r="3.5" fill="#F7E3BE" fillOpacity="0.55" />
      <circle cx="745" cy="365" r="3.5" fill="#4CA9CF" fillOpacity="0.55" />
    </svg>
  );
}

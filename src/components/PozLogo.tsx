import React from 'react';

interface PozLogoProps {
  variant?: 'emblem' | 'wordmark' | 'compact';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  sheen?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { width: 72, height: 24 },
  md: { width: 108, height: 36 },
  lg: { width: 164, height: 54 },
  xl: { width: 224, height: 74 },
};

export const PozLogo: React.FC<PozLogoProps> = ({
  variant = 'emblem',
  size = 'md',
  sheen = false,
  className = '',
}) => {
  const { width, height } = SIZE_MAP[size];

  if (variant === 'wordmark') {
    return (
      <span
        className={`inline-flex items-center font-semibold tracking-[0.26em] uppercase poz-metal-text select-none whitespace-nowrap shrink-0 ${
          size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg'
        } ${className}`}
        aria-label="Pozora"
      >
        Pozora
      </span>
    );
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none overflow-hidden ${className}`}
      style={{ width, height }}
      aria-label="Pozora"
    >
      <svg
        viewBox="0 0 430 80"
        width={width}
        height={height}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        role="img"
        aria-label="Pozora Logo"
      >
        <defs>
          <linearGradient id="pozMetal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="36%" stopColor="#C9CDD3" />
            <stop offset="70%" stopColor="#858991" />
            <stop offset="100%" stopColor="#E1E3E7" />
          </linearGradient>
          <linearGradient id="pozRing" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#F3F4F6" />
            <stop offset="30%" stopColor="#858991" />
            <stop offset="65%" stopColor="#292B30" />
            <stop offset="100%" stopColor="#E1E3E7" />
          </linearGradient>
          <radialGradient id="pozGlass" cx="38%" cy="34%" r="65%">
            <stop offset="0%" stopColor="#414349" />
            <stop offset="45%" stopColor="#141519" />
            <stop offset="100%" stopColor="#080809" />
          </radialGradient>
        </defs>

        {/* Letter P */}
        <path
          d="M24 14H56.5C68.6 14 76.5 21.3 76.5 32.4C76.5 43.5 68.6 50.8 56.5 50.8H37.8V66H24V14ZM37.8 25.2V39.6H54.8C60.1 39.6 63.1 36.9 63.1 32.4C63.1 27.9 60.1 25.2 54.8 25.2H37.8Z"
          fill="url(#pozMetal)"
        />

        {/* Integrated Camera Lens forming the O */}
        <g transform="translate(120, 40)">
          {/* Outer machined titanium barrel */}
          <circle r="29" fill="#080809" stroke="url(#pozRing)" strokeWidth="4.2" />
          {/* Precision focus knurling ring */}
          <circle
            r="23.5"
            fill="none"
            stroke="#858991"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="2 3"
          />
          {/* Inner optical glass */}
          <circle r="19.5" fill="url(#pozGlass)" stroke="#C9CDD3" strokeOpacity="0.35" strokeWidth="1" />
          {/* Aperture blades ring */}
          <polygon
            points="0,-12 10.4,-6 10.4,6 0,12 -10.4,6 -10.4,-6"
            fill="#080809"
            stroke="#C9CDD3"
            strokeOpacity="0.48"
            strokeWidth="1.1"
          />
          {/* Inner pupil */}
          <circle r="5.5" fill="#080809" stroke="#858991" strokeOpacity="0.5" strokeWidth="0.9" />
          {/* Subtle glass glint */}
          <ellipse cx="-6.5" cy="-7" rx="4.2" ry="2.2" transform="rotate(-32 -6.5 -7)" fill="#FFFFFF" fillOpacity="0.55" />
          <circle cx="6.2" cy="6.2" r="1.5" fill="#E1E3E7" fillOpacity="0.35" />
        </g>

        {/* Letter Z */}
        <path
          d="M167 14H216V24.6L184.6 54.8H216.5V66H166.2V55.4L197.6 25.2H167V14Z"
          fill="url(#pozMetal)"
        />
        {/* O, R and A complete the Pozora wordmark. */}
        <path d="M252 12a28 28 0 1 0 0 56 28 28 0 0 0 0-56Zm0 13a15 15 0 1 1 0 30 15 15 0 0 1 0-30Z" fill="url(#pozMetal)" />
        <path d="M293 14h26c14 0 22 7 22 18 0 8-4 14-11 17l15 17h-17l-13-15h-9v15h-13V14Zm13 12v13h12c6 0 9-2 9-7s-3-6-9-6h-12Z" fill="url(#pozMetal)" />
        <path d="M376 14h15l22 52h-15l-4-11h-22l-4 11h-15l23-52Zm0 30h14l-7-18-7 18Z" fill="url(#pozMetal)" />
      </svg>

      {sheen && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-poz-sheen" />
        </div>
      )}
    </div>
  );
};

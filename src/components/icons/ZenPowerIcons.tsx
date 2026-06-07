interface ZenIconProps {
  className?: string;
  size?: number;
}

// Zen Zap Icon - Simple lightning bolt
export const ZenZap = ({ className = "", size = 16 }: ZenIconProps) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className={className}
  >
    <polygon points="13,2 3,14 12,14 11,22 21,10 12,10 13,2" />
  </svg>
);

// Zen Magnet Icon - Simple U-shaped magnet
export const ZenMagnet = ({ className = "", size = 16 }: ZenIconProps) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className={className}
  >
    <path d="M6 15h2v6a3 3 0 003 3 3 3 0 003-3v-6h2" />
    <rect x="6" y="9" width="2" height="6" />
    <rect x="16" y="9" width="2" height="6" />
  </svg>
);

// Zen Shield Icon - Simple shield outline
export const ZenShield = ({ className = "", size = 16 }: ZenIconProps) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className={className}
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

// Zen Flower Icon - Simple flower outline
export const ZenFlower = ({ className = "", size = 16 }: ZenIconProps) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M12 1v6m0 6v6" />
    <path d="M5.64 7.64l4.24 4.24m4.24 0l4.24-4.24" />
    <path d="M7.64 16.36l4.24-4.24m0-4.24l4.24-4.24" />
  </svg>
);

// Zen Castle Icon - Simple building outline
export const ZenCastle = ({ className = "", size = 16 }: ZenIconProps) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className={className}
  >
    <path d="M3 21h18" />
    <path d="M5 21V7l8-4v18" />
    <path d="M19 21V11l-6-4" />
    <path d="M9 9v1a2 2 0 002 2h1" />
    <path d="M9 21v-7a2 2 0 012-2h2a2 2 0 012 2v7" />
  </svg>
);

// Zen Star Icon - Simple star outline
export const ZenStar = ({ className = "", size = 16 }: ZenIconProps) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className={className}
  >
    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26 12,2" />
  </svg>
);
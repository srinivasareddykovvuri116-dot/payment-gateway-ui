interface LogoProps {
  className?: string;
}

export const Logo = ({ className = 'h-9 w-9' }: LogoProps) => (
  <svg
    viewBox="0 0 64 64"
    aria-hidden="true"
    focusable="false"
    className={className}
  >
    <defs>
      <linearGradient id="logo-card" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ef4444" />
        <stop offset="1" stopColor="#991b1b" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="14" fill="#09090b" />
    <rect x="8" y="16" width="48" height="32" rx="6" fill="url(#logo-card)" />
    <rect x="8" y="24" width="48" height="6" fill="#09090b" opacity="0.55" />
    <rect x="14" y="36" width="10" height="7" rx="2" fill="#fcd34d" />
    <circle cx="48" cy="46" r="10" fill="#10b981" stroke="#09090b" strokeWidth="3" />
    <path
      d="M43.5 46.2l3.2 3.2 5-5.6"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const LogoMark = ({ size = 20, className = "" }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="16" cy="16" r="13" strokeWidth="1" />
    <line x1="16" y1="3"  x2="16" y2="7"  strokeWidth="1" />
    <line x1="29" y1="16" x2="25" y2="16" strokeWidth="1" />
    <line x1="16" y1="29" x2="16" y2="25" strokeWidth="1" />
    <line x1="3"  y1="16" x2="7"  y2="16" strokeWidth="1" />
    <circle cx="16" cy="16" r="1.5" fill="currentColor" stroke="none" />
  </svg>
);

export default LogoMark;

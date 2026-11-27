export function LogoMark({ size = 32, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect className="logo-mark-bg" width="32" height="32" rx="8" />
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="7.5"
        stroke="#FFFFFF"
        strokeOpacity="0.1"
      />
      <path
        d="M7.2 14.5V11.8C7.2 9.48 9.08 7.6 11.4 7.6H19.1V5.6L24.8 9.85L19.1 14.1V12.1H11.9C11.35 12.1 10.9 12.55 10.9 13.1V14.5H7.2Z"
        fill="#FFFFFF"
      />
      <path
        d="M24.8 17.5V20.2C24.8 22.52 22.92 24.4 20.6 24.4H12.9V26.4L7.2 22.15L12.9 17.9V19.9H20.1C20.65 19.9 21.1 19.45 21.1 18.9V17.5H24.8Z"
        fill="#7C70FF"
      />
    </svg>
  );
}

export default function Logo({ compact = false, size = 30 }) {
  return (
    <span className="ilc-logo">
      <LogoMark size={size} className="ilc-logo-mark" />
      {!compact && (
        <span className="ilc-wordmark">
          <span className="ilc-wordmark-i">ILove</span>
          <span className="ilc-wordmark-convert">Convert</span>
        </span>
      )}
    </span>
  );
}

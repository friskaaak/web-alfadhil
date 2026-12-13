import React from 'react';

export default function BrandLogo({ variant = 'dark' }) {
  const isLight = variant === 'light';
  const primaryFill = isLight ? '#FFFFFF' : '#14532D';
  const subTextColor = isLight ? 'rgba(255,255,255,0.75)' : '#15803D';

  return (
    <div className="d-inline-flex align-items-center gap-2 text-decoration-none">
      <svg
        width="40"
        height="40"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="14"
          fill={isLight ? 'rgba(255,255,255,0.12)' : '#14532D'}
        />
        <rect x="19" y="19" width="26" height="26" stroke="#EAB308" strokeWidth="2.5" />
        <rect
          x="19"
          y="19"
          width="26"
          height="26"
          transform="rotate(45 32 32)"
          stroke="#EAB308"
          strokeWidth="2.5"
        />
        <circle cx="32" cy="32" r="5" fill="#FFFFFF" />
      </svg>
      <div className="d-flex flex-column lh-1">
        <span
          className="font-heading fw-bold"
          style={{
            fontSize: '1.25rem',
            letterSpacing: '0.03em',
            color: primaryFill,
          }}
        >
          AL-FADHIL
        </span>
        <span
          style={{
            fontSize: '0.65rem',
            fontWeight: 600,
            letterSpacing: '0.14em',
            color: subTextColor,
            marginTop: '3px',
          }}
        >
          PONDOK PESANTREN
        </span>
      </div>
    </div>
  );
}
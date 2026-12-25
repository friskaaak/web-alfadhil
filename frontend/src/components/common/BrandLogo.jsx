import React from 'react';

export default function BrandLogo({ variant = 'dark' }) {
  const isLight = variant === 'light';
  const primaryFill = isLight ? '#FFFFFF' : '#14532D';
  const subTextColor = isLight ? 'rgba(255,255,255,0.75)' : '#15803D';

  return (
    <div className="d-inline-flex align-items-center gap-2 text-decoration-none">
      <img
  src="/logo-alfadhil.svg"
  alt="Logo Pondok Pesantren ALFADHIL ARROZI"
  style={{
    height: '46px',
    width: 'auto',
    objectFit: 'contain',
    display: 'block',
    flexShrink: 0,
  }}
/>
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
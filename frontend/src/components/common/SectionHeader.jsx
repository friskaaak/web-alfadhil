import React from 'react';

export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  light = false,
  className = '',
}) {
  const isCenter = align === 'center';

  return (
    <div
      className={`${isCenter ? 'text-center mx-auto' : ''} mb-4 mb-md-5 ${className}`}
      style={{ maxWidth: isCenter ? '680px' : '100%' }}
    >
      {eyebrow && (
        <div
          className="section-eyebrow"
          style={light ? { color: '#EAB308' } : undefined}
        >
          {eyebrow}
        </div>
      )}
      <h2
        className="mb-3"
        style={{
          fontSize: 'var(--text-3xl)',
          color: light ? '#FFFFFF' : 'var(--color-charcoal-black)',
        }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className="mb-0"
          style={{
            fontSize: 'var(--text-base)',
            color: light ? 'rgba(255,255,255,0.82)' : 'var(--color-text-muted)',
            maxWidth: '640px',
            marginLeft: isCenter ? 'auto' : 0,
            marginRight: isCenter ? 'auto' : 0,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
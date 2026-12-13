import React from 'react';
import { Link } from 'react-router-dom';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accentColor = 'var(--color-primary-green)',
  badgeText,
  to,
}) {
  const cardContent = (
    <div className="alfadhil-card alfadhil-card-hover h-100 p-4 d-flex flex-column justify-content-between">
      <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
        <div>
          <span
            className="d-block text-uppercase fw-semibold mb-1"
            style={{
              fontSize: '0.7rem',
              letterSpacing: '0.06em',
              color: 'var(--color-text-muted)',
            }}
          >
            {title}
          </span>
          <div
            className="font-heading fw-bold"
            style={{
              fontSize: '1.65rem',
              color: 'var(--color-charcoal-black)',
              lineHeight: 1.2,
            }}
          >
            {value}
          </div>
        </div>

        {Icon && (
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
            style={{
              width: '44px',
              height: '44px',
              backgroundColor: 'var(--color-light-green)',
              color: accentColor,
              border: '1px solid var(--color-border-green)',
            }}
          >
            <Icon size={21} />
          </div>
        )}
      </div>

      <div className="d-flex align-items-center justify-content-between gap-2 pt-2 border-top">
        <span className="small text-muted">{subtitle}</span>
        {badgeText && (
          <span
            className="px-2 py-1 rounded-pill fw-semibold"
            style={{
              fontSize: '0.68rem',
              backgroundColor: '#FEF9C3',
              color: '#854D0E',
            }}
          >
            {badgeText}
          </span>
        )}
      </div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="text-decoration-none d-block h-100">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
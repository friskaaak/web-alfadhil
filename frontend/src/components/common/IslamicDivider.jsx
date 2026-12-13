import React from 'react';

export default function IslamicDivider({ className = '' }) {
  return (
    <div
      className={`d-flex align-items-center justify-content-center my-4 ${className}`}
      aria-hidden="true"
    >
      <div
        style={{
          height: '1px',
          width: '90px',
          backgroundColor: 'rgba(20, 83, 45, 0.2)',
        }}
      />
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        className="mx-3"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="6" y="6" width="12" height="12" stroke="#EAB308" strokeWidth="1.6" />
        <rect
          x="6"
          y="6"
          width="12"
          height="12"
          transform="rotate(45 12 12)"
          stroke="#14532D"
          strokeWidth="1.6"
        />
      </svg>
      <div
        style={{
          height: '1px',
          width: '90px',
          backgroundColor: 'rgba(20, 83, 45, 0.2)',
        }}
      />
    </div>
  );
}
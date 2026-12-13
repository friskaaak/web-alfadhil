import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({ title, subtitle, breadcrumb }) {
  return (
    <section
      className="bg-deep-green bg-islamic-lattice-light position-relative"
      style={{
        paddingTop: '4rem',
        paddingBottom: '4rem',
        borderBottom: '3px solid var(--color-gold-yellow)',
      }}
    >
      <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
        <nav aria-label="breadcrumb" className="mb-3">
          <ol className="breadcrumb mb-0" style={{ fontSize: 'var(--text-sm)' }}>
            <li className="breadcrumb-item">
              <Link to="/" className="text-white-50 text-decoration-none">
                Beranda
              </Link>
            </li>
            <li
              className="breadcrumb-item active text-white d-inline-flex align-items-center gap-1"
              aria-current="page"
            >
              <ChevronRight size={14} className="text-warning" />
              <span>{breadcrumb || title}</span>
            </li>
          </ol>
        </nav>

        <h1
          className="text-white mb-3"
          style={{ fontSize: 'var(--text-3xl)', maxWidth: '760px' }}
        >
          {title}
        </h1>

        {subtitle && (
          <p
            className="mb-0"
            style={{
              color: 'rgba(255, 255, 255, 0.85)',
              fontSize: 'var(--text-lg)',
              maxWidth: '680px',
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
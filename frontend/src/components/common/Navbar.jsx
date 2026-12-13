import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';

const NAV_LINKS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/informasi-pondok', label: 'Informasi Pondok' },
  { to: '/cara-mendaftar', label: 'Cara Mendaftar' },
  { to: '/donasi', label: 'Donasi' },
  { to: '/galeri', label: 'Galeri Acara' },
  { to: '/kontak', label: 'Kontak' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className="sticky-top bg-white"
      style={{
        borderBottom: '1px solid var(--color-border-light)',
        boxShadow: scrolled ? 'var(--shadow-sm)' : 'none',
        transition: 'box-shadow var(--transition-base)',
        zIndex: 1030,
      }}
    >
      <div
        className="container d-flex align-items-center justify-content-between"
        style={{ maxWidth: 'var(--container-max)', height: 'var(--navbar-height)' }}
      >
        <Link to="/" className="text-decoration-none" aria-label="Beranda Pondok Pesantren AL-FADHIL">
          <BrandLogo variant="dark" />
        </Link>

        <nav className="d-none d-lg-flex align-items-center gap-4" aria-label="Navigasi Utama">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className="text-decoration-none position-relative py-2"
              style={({ isActive }) => ({
                fontSize: 'var(--text-sm)',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--color-deep-green)' : 'var(--color-charcoal-black)',
                borderBottom: isActive
                  ? '2px solid var(--color-gold-yellow)'
                  : '2px solid transparent',
                transition: 'color var(--transition-fast), border-color var(--transition-fast)',
              })}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="d-none d-lg-block">
          <Link to="/cara-mendaftar" className="btn-alfadhil-primary">
            <span>Daftar Sekarang</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <button
          type="button"
          className="btn d-lg-none p-2 border-0"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          style={{ color: 'var(--color-deep-green)' }}
        >
          {mobileOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {mobileOpen && (
        <div
          className="d-lg-none bg-white border-top"
          style={{
            borderColor: 'var(--color-border-light)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div className="container py-3 d-flex flex-column gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className="text-decoration-none px-3 py-2 rounded-2"
                style={({ isActive }) => ({
                  fontSize: 'var(--text-base)',
                  fontWeight: isActive ? 600 : 500,
                  backgroundColor: isActive ? 'var(--color-light-green)' : 'transparent',
                  color: isActive ? 'var(--color-deep-green)' : 'var(--color-charcoal-black)',
                })}
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 mt-2 border-top">
              <Link to="/cara-mendaftar" className="btn-alfadhil-primary w-100">
                <span>Daftar Sekarang</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
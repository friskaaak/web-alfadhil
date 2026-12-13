import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Lock } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';
import { buildWhatsAppUrl } from '../../utils/formatters.js';

function InstagramIcon({ size = 17 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ size = 17 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export default function Footer({ profile }) {
  const currentYear = new Date().getFullYear();

  const description =
    profile?.short_description ||
    'Lembaga pendidikan Islam yang berkomitmen menanamkan ilmu syar’i, membentuk akhlakul karimah, serta membina kemandirian santri.';
  const address = profile?.address || 'Alamat resmi pondok sedang diperbarui oleh administrator.';
  const whatsapp = profile?.whatsapp || '';
  const email = profile?.email || '';
  const instagram = profile?.instagram || '';
  const facebook = profile?.facebook || '';

  return (
    <footer className="bg-deep-green text-white pt-5 pb-4">
      <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
        <div className="row g-4 pb-4">
          <div className="col-lg-4 col-md-6">
            <div className="mb-3">
              <BrandLogo variant="light" />
            </div>
            <p
              className="mb-4"
              style={{
                color: 'rgba(255, 255, 255, 0.8)',
                fontSize: 'var(--text-sm)',
                lineHeight: 1.7,
              }}
            >
              {description}
            </p>
            <div className="d-flex align-items-center gap-2">
              {instagram && (
                <a
                  href={instagram.startsWith('http') ? instagram : `https://instagram.com/${instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram Pondok Pesantren AL-FADHIL"
                  className="d-inline-flex align-items-center justify-content-center rounded-circle text-white text-decoration-none"
                  style={{
                    width: '38px',
                    height: '38px',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.15)',
                  }}
                >
                  <InstagramIcon size={17} />
                </a>
              )}
              {facebook && (
                <a
                  href={facebook.startsWith('http') ? facebook : `https://facebook.com/${facebook}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook Pondok Pesantren AL-FADHIL"
                  className="d-inline-flex align-items-center justify-content-center rounded-circle text-white text-decoration-none"
                  style={{
                    width: '38px',
                    height: '38px',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.15)',
                  }}
                >
                  <FacebookIcon size={17} />
                </a>
              )}
            </div>
          </div>

          <div className="col-lg-2 col-md-6">
            <h6
              className="text-uppercase mb-3"
              style={{ fontSize: 'var(--text-xs)', letterSpacing: '0.1em', color: '#EAB308' }}
            >
              Navigasi
            </h6>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0" style={{ fontSize: 'var(--text-sm)' }}>
              <li><Link to="/" className="text-white-50 text-decoration-none">Beranda</Link></li>
              <li><Link to="/informasi-pondok" className="text-white-50 text-decoration-none">Informasi Pondok</Link></li>
              <li><Link to="/cara-mendaftar" className="text-white-50 text-decoration-none">Cara Mendaftar</Link></li>
              <li><Link to="/donasi" className="text-white-50 text-decoration-none">Donasi</Link></li>
              <li><Link to="/galeri" className="text-white-50 text-decoration-none">Galeri Acara</Link></li>
              <li><Link to="/kontak" className="text-white-50 text-decoration-none">Kontak</Link></li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6">
            <h6
              className="text-white text-uppercase mb-3"
              style={{ fontSize: 'var(--text-xs)', letterSpacing: '0.1em' }}
            >
              Layanan Informasi
            </h6>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0" style={{ fontSize: 'var(--text-sm)' }}>
              <li><Link to="/cara-mendaftar" className="text-white-50 text-decoration-none">Penerimaan Santri Baru</Link></li>
              <li><Link to="/informasi-pondok" className="text-white-50 text-decoration-none">Visi, Misi & Program</Link></li>
              <li><Link to="/donasi" className="text-white-50 text-decoration-none">Konfirmasi Donasi</Link></li>
              <li><Link to="/kontak" className="text-white-50 text-decoration-none">Kirim Pesan & Pertanyaan</Link></li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6">
            <h6
              className="text-white text-uppercase mb-3"
              style={{ fontSize: 'var(--text-xs)', letterSpacing: '0.1em' }}
            >
              Kontak Resmi
            </h6>
            <ul className="list-unstyled d-flex flex-column gap-3 mb-0" style={{ fontSize: 'var(--text-sm)' }}>
              <li className="d-flex align-items-start gap-2 text-white-50">
                <MapPin size={17} className="flex-shrink-0 mt-1" style={{ color: '#EAB308' }} />
                <span>{address}</span>
              </li>
              {whatsapp && (
                <li className="d-flex align-items-center gap-2">
                  <Phone size={17} className="flex-shrink-0" style={{ color: '#EAB308' }} />
                  <a
                    href={buildWhatsAppUrl(whatsapp)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-white-50 text-decoration-none"
                  >
                    {whatsapp}
                  </a>
                </li>
              )}
              {email && (
                <li className="d-flex align-items-center gap-2">
                  <Mail size={17} className="flex-shrink-0" style={{ color: '#EAB308' }} />
                  <a href={`mailto:${email}`} className="text-white-50 text-decoration-none">
                    {email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div
          className="pt-3 mt-2 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2"
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.14)',
            fontSize: 'var(--text-xs)',
            color: 'rgba(255, 255, 255, 0.7)',
          }}
        >
          <p className="mb-0">
            &copy; {currentYear} {profile?.name || 'Pondok Pesantren AL-FADHIL'}. Seluruh hak cipta dilindungi.
          </p>
          <Link
            to="/admin/login"
            className="text-white-50 text-decoration-none d-inline-flex align-items-center gap-1"
          >
            <Lock size={12} />
            <span>Akses Pengurus</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
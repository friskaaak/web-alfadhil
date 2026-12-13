import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';

const ROUTE_TITLES = {
  '/admin': 'Dashboard Overview',
  '/admin/profil-pondok': 'Manajemen Profil Pondok',
  '/admin/program-pendidikan': 'Manajemen Program Pendidikan',
  '/admin/pendaftaran': 'Manajemen Pendaftaran Santri',
  '/admin/donasi': 'Manajemen Donasi & Verifikasi',
  '/admin/galeri': 'Manajemen Galeri Acara',
  '/admin/pesan': 'Pesan Masuk Pengunjung',
  '/admin/akun': 'Pengaturan Akun Administrator',
};

export default function AdminTopbar({ onOpenMobileSidebar }) {
  const { pathname } = useLocation();
  const { user } = useAuth();

  const pageTitle = ROUTE_TITLES[pathname] || 'Panel Administrator';

  return (
    <header
      className="bg-white sticky-top px-3 px-md-4 d-flex align-items-center justify-content-between"
      style={{
        height: 'var(--navbar-height)',
        borderBottom: '1px solid var(--color-border-light)',
        zIndex: 1020,
      }}
    >
      <div className="d-flex align-items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="btn d-lg-none p-2 border-0"
          style={{ color: 'var(--color-deep-green)' }}
          aria-label="Buka navigasi admin"
        >
          <Menu size={24} />
        </button>
        <div>
          <h5 className="mb-0 fw-bold">{pageTitle}</h5>
          <span className="small text-muted d-none d-sm-inline">
            Sistem Informasi Resmi Pondok Pesantren AL-FADHIL
          </span>
        </div>
      </div>

      <div className="d-flex align-items-center gap-2">
        <div className="text-end d-none sm-block d-md-block">
          <div className="small fw-semibold lh-1">{user?.name || 'Administrator'}</div>
          <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
            {user?.email || 'admin@alfadhil.ponpes.id'}
          </span>
        </div>
        <div
          className="rounded-circle d-flex align-items-center justify-content-center"
          style={{
            width: '40px',
            height: '40px',
            backgroundColor: 'var(--color-light-green)',
            color: 'var(--color-deep-green)',
            border: '1px solid var(--color-border-green)',
          }}
        >
          <ShieldCheck size={20} />
        </div>
      </div>
    </header>
  );
}
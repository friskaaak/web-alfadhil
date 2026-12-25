import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  BookOpen,
  UserPlus,
  HeartHandshake,
  Image,
  Mail,
  UserCog,
  ExternalLink,
  LogOut,
  X,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo.jsx';

const ADMIN_MENU = [
  { to: '/admin', label: 'Dashboard Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/profil-pondok', label: 'Profil Pondok', icon: Building2 },
  { to: '/admin/program-pendidikan', label: 'Program Pendidikan', icon: BookOpen },
  { to: '/admin/pendaftaran', label: 'Pendaftaran Santri', icon: UserPlus },
  { to: '/admin/donasi', label: 'Donasi & Verifikasi', icon: HeartHandshake },
  { to: '/admin/galeri', label: 'Galeri Acara', icon: Image },
  { to: '/admin/pesan', label: 'Pesan Masuk', icon: Mail },
  { to: '/admin/akun', label: 'Pengaturan Akun', icon: UserCog },
];

export default function AdminSidebar({ mobileOpen, onClose, onLogout }) {
  const sidebarInner = (
    <div
      className="d-flex flex-column bg-deep-green text-white"
      style={{
        width: 'var(--sidebar-width)',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Header Brand */}
      <div
        className="px-4 d-flex align-items-center justify-content-between flex-shrink-0"
        style={{
          height: 'var(--navbar-height)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
        }}
      >
        <Link to="/admin" className="text-decoration-none" onClick={onClose}>
          <BrandLogo variant="light" />
        </Link>
        {mobileOpen && (
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm text-white border-0 p-1 d-lg-none"
            aria-label="Tutup menu admin"
          >
            <X size={22} />
          </button>
        )}
      </div>

      {/* Daftar Menu Navigasi */}
      <div className="flex-grow-1 overflow-auto px-3 py-4" style={{ minHeight: 0 }}>
        <div
          className="px-3 mb-2 text-uppercase fw-semibold"
          style={{
            fontSize: '0.68rem',
            letterSpacing: '0.1em',
            color: 'rgba(255, 255, 255, 0.55)',
          }}
        >
          Panel Manajemen Konten
        </div>

        <nav className="d-flex flex-column gap-1" aria-label="Menu Administrator">
          {ADMIN_MENU.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className="text-decoration-none d-flex align-items-center gap-3 px-3 py-2 rounded-3"
                style={({ isActive }) => ({
                  fontSize: 'var(--text-sm)',
                  fontWeight: isActive ? 600 : 500,
                  backgroundColor: isActive ? 'rgba(255, 255, 255, 0.14)' : 'transparent',
                  color: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.78)',
                  borderLeft: isActive
                    ? '3px solid var(--color-gold-yellow)'
                    : '3px solid transparent',
                  transition: 'all var(--transition-fast)',
                })}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Sidebar */}
      <div
        className="p-3 d-flex flex-column gap-2 flex-shrink-0"
        style={{ borderTop: '1px solid rgba(255, 255, 255, 0.12)' }}
      >
        <Link
          to="/"
          target="_blank"
          rel="noreferrer"
          className="btn btn-sm d-flex align-items-center justify-content-center gap-2 text-white"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
          }}
        >
          <ExternalLink size={15} />
          <span>Lihat Website Publik</span>
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="btn btn-sm d-flex align-items-center justify-content-center gap-2 text-warning fw-semibold"
          style={{
            backgroundColor: 'rgba(234, 179, 8, 0.12)',
            border: '1px solid rgba(234, 179, 8, 0.3)',
          }}
        >
          <LogOut size={15} />
          <span>Keluar (Logout)</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Ruang pengganjal desktop agar konten kanan tidak tertimpa sidebar */}
      <div
        className="d-none d-lg-block flex-shrink-0"
        style={{ width: 'var(--sidebar-width)' }}
        aria-hidden="true"
      />

      {/* Sidebar Desktop terkunci penuh dari atas sampai bawah layar */}
      <aside
        className="d-none d-lg-block position-fixed top-0 bottom-0 start-0"
        style={{
          width: 'var(--sidebar-width)',
          zIndex: 1030,
        }}
      >
        {sidebarInner}
      </aside>

      {/* Drawer Sidebar Mobile */}
      {mobileOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-lg-none"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)', zIndex: 1055 }}
          onClick={onClose}
        >
          <div
            className="h-100"
            style={{ width: 'var(--sidebar-width)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarInner}
          </div>
        </div>
      )}
    </>
  );
}
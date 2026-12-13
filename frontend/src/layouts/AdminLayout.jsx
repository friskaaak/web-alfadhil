import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar.jsx';
import AdminTopbar from '../components/admin/AdminTopbar.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="d-flex min-vh-100 bg-soft-gray">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex-grow-1 d-flex flex-column min-w-0">
        <AdminTopbar onOpenMobileSidebar={() => setMobileOpen(true)} />
        <main className="flex-grow-1 p-3 p-md-4">
          <div className="container-fluid px-0" style={{ maxWidth: '1280px' }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
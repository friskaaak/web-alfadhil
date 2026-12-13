import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';

// Halaman Publik
import HomePage from '../pages/public/HomePage.jsx';
import AboutPage from '../pages/public/AboutPage.jsx';
import RegistrationPage from '../pages/public/RegistrationPage.jsx';
import DonationPage from '../pages/public/DonationPage.jsx';
import GalleryPage from '../pages/public/GalleryPage.jsx';
import ContactPage from '../pages/public/ContactPage.jsx';

// Halaman Administrator
import AdminLoginPage from '../pages/admin/AdminLoginPage.jsx';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx';
import AdminProfilePage from '../pages/admin/AdminProfilePage.jsx';
import AdminProgramsPage from '../pages/admin/AdminProgramsPage.jsx';
import AdminRegistrationsPage from '../pages/admin/AdminRegistrationsPage.jsx';
import AdminDonationsPage from '../pages/admin/AdminDonationsPage.jsx';
import AdminGalleryPage from '../pages/admin/AdminGalleryPage.jsx';
import AdminMessagesPage from '../pages/admin/AdminMessagesPage.jsx';
import AdminAccountPage from '../pages/admin/AdminAccountPage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Rute Pengunjung Publik */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/informasi-pondok" element={<AboutPage />} />
        <Route path="/cara-mendaftar" element={<RegistrationPage />} />
        <Route path="/donasi" element={<DonationPage />} />
        <Route path="/galeri" element={<GalleryPage />} />
        <Route path="/kontak" element={<ContactPage />} />
      </Route>

      {/* Rute Login Administrator */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Rute Dashboard Administrator Terproteksi Sanctum */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="profil-pondok" element={<AdminProfilePage />} />
        <Route path="program-pendidikan" element={<AdminProgramsPage />} />
        <Route path="pendaftaran" element={<AdminRegistrationsPage />} />
        <Route path="donasi" element={<AdminDonationsPage />} />
        <Route path="galeri" element={<AdminGalleryPage />} />
        <Route path="pesan" element={<AdminMessagesPage />} />
        <Route path="akun" element={<AdminAccountPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
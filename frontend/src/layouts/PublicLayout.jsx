import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';
import Footer from '../components/common/Footer.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { publicService } from '../services/publicService.js';

export default function PublicLayout() {
  const {
    data: profile,
    loading: profileLoading,
    refetch: refetchProfile,
  } = useFetch(() => publicService.getPondokProfile(), []);

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1">
        <Outlet context={{ profile, profileLoading, refetchProfile }} />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
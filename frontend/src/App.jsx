import React from 'react';
import { AuthProvider } from './contexts/AuthContext.jsx';
import ScrollToTop from './components/common/ScrollToTop.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

export default function App() {
  return (
    <AuthProvider>
      <ScrollToTop />
      <AppRoutes />
    </AuthProvider>
  );
}
import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff, AlertCircle, ArrowLeft, LogIn } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';

export default function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || '/admin';
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Email dan kata sandi administrator wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      const redirectTo = location.state?.from?.pathname || '/admin';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          'Login gagal. Periksa kembali email dan kata sandi administrator.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light-green bg-islamic-lattice p-3">
      <div className="w-100" style={{ maxWidth: '440px' }}>
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none">
            <BrandLogo variant="dark" />
          </Link>
        </div>

        <div
          className="alfadhil-card p-4 p-md-5 shadow-sm"
          style={{ borderTop: '4px solid var(--color-deep-green)' }}
        >
          <div className="text-center mb-4">
            <div
              className="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
              style={{
                width: '52px',
                height: '52px',
                backgroundColor: 'var(--color-light-green)',
                color: 'var(--color-deep-green)',
                border: '1px solid var(--color-border-green)',
              }}
            >
              <Lock size={23} />
            </div>
            <h3 className="mb-1">Login Administrator</h3>
            <p className="small text-muted mb-0">
              Masuk ke sistem pengelolaan konten resmi Pondok Pesantren AL-FADHIL.
            </p>
          </div>

          {errorMsg && (
            <div className="alert alert-danger d-flex align-items-center gap-2 small mb-4">
              <AlertCircle size={17} className="flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="admin_email" className="form-label">
                Email Administrator
              </label>
              <input
                type="email"
                id="admin_email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-control"
                placeholder="admin@alfadhil.ponpes.id"
                autoComplete="email"
                disabled={submitting}
              />
            </div>

            <div className="mb-4">
              <label htmlFor="admin_password" className="form-label">
                Kata Sandi
              </label>
              <div className="input-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="admin_password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-control"
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  disabled={submitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="btn btn-outline-secondary"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-alfadhil-primary w-100 py-3"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" />
                  <span>Memverifikasi Akun...</span>
                </>
              ) : (
                <>
                  <LogIn size={17} />
                  <span>Masuk ke Dashboard</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className="text-center mt-4">
          <Link
            to="/"
            className="text-decoration-none small fw-semibold d-inline-flex align-items-center gap-1"
            style={{ color: 'var(--color-deep-green)' }}
          >
            <ArrowLeft size={15} />
            <span>Kembali ke Halaman Utama Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
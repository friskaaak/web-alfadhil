import React, { useState } from 'react';
import { Save, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { adminService } from '../../services/adminService.js';

export default function AdminAccountPage() {
  const { user, updateUserState } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setFieldErrors({});

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
      };

      if (newPassword) {
        payload.current_password = currentPassword;
        payload.new_password = newPassword;
        payload.new_password_confirmation = newPasswordConfirmation;
      }

      const res = await adminService.updateAccount(payload);
      const updated = res.data?.data ?? res.data;
      updateUserState(updated);

      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirmation('');
      setSuccessMsg('Informasi akun administrator berhasil diperbarui.');
    } catch (err) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        const mapped = {};
        Object.entries(err.response.data.errors).forEach(([k, msgs]) => {
          mapped[k] = Array.isArray(msgs) ? msgs[0] : msgs;
        });
        setFieldErrors(mapped);
        setErrorMsg(err.response?.data?.message || 'Periksa kembali isian akun.');
      } else {
        setErrorMsg(err.response?.data?.message || 'Gagal memperbarui akun administrator.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '680px' }}>
      <div className="alfadhil-card p-4 p-md-5">
        <h5 className="fw-bold mb-1">Profil & Keamanan Akun Administrator</h5>
        <p className="small text-muted mb-4">
          Perbarui nama tampilan, alamat email login, atau ganti kata sandi secara berkala untuk
          menjaga keamanan akses dashboard.
        </p>

        {successMsg && (
          <div className="alert alert-success d-flex align-items-center gap-2 small mb-4">
            <CheckCircle2 size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="alert alert-danger d-flex align-items-center gap-2 small mb-4">
            <AlertCircle size={18} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="acc_name" className="form-label">
              Nama Lengkap Administrator
            </label>
            <input
              type="text"
              id="acc_name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`form-control ${fieldErrors.name ? 'is-invalid' : ''}`}
              required
            />
            {fieldErrors.name && <div className="invalid-feedback">{fieldErrors.name}</div>}
          </div>

          <div className="mb-4">
            <label htmlFor="acc_email" className="form-label">
              Email Login Administrator
            </label>
            <input
              type="email"
              id="acc_email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
              required
            />
            {fieldErrors.email && <div className="invalid-feedback">{fieldErrors.email}</div>}
          </div>

          <hr className="my-4" />

          <h6 className="d-flex align-items-center gap-2 fw-bold mb-3">
            <KeyRound size={17} className="text-success" />
            <span>Ubah Kata Sandi (Opsional)</span>
          </h6>

          <div className="mb-3">
            <label htmlFor="current_password" className="form-label">
              Kata Sandi Saat Ini
            </label>
            <input
              type="password"
              id="current_password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={`form-control ${fieldErrors.current_password ? 'is-invalid' : ''}`}
              placeholder="Wajib diisi jika ingin mengubah kata sandi"
            />
            {fieldErrors.current_password && (
              <div className="invalid-feedback">{fieldErrors.current_password}</div>
            )}
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label htmlFor="new_password" className="form-label">
                Kata Sandi Baru (Minimal 8 Karakter)
              </label>
              <input
                type="password"
                id="new_password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={`form-control ${fieldErrors.new_password ? 'is-invalid' : ''}`}
                placeholder="Kosongkan jika tidak diganti"
              />
              {fieldErrors.new_password && (
                <div className="invalid-feedback">{fieldErrors.new_password}</div>
              )}
            </div>

            <div className="col-md-6">
              <label htmlFor="new_password_confirmation" className="form-label">
                Konfirmasi Kata Sandi Baru
              </label>
              <input
                type="password"
                id="new_password_confirmation"
                value={newPasswordConfirmation}
                onChange={(e) => setNewPasswordConfirmation(e.target.value)}
                className="form-control"
                placeholder="Ulangi kata sandi baru"
              />
            </div>
          </div>

          <button type="submit" className="btn-alfadhil-primary" disabled={submitting}>
            <Save size={16} />
            <span>{submitting ? 'Menyimpan Perubahan...' : 'Simpan Pengaturan Akun'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
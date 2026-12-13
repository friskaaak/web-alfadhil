import React from 'react';
import { AlertCircle, RefreshCw, Inbox } from 'lucide-react';

export default function DataStateWrapper({
  loading,
  error,
  isEmpty = false,
  emptyMessage = 'Belum ada data yang tersedia saat ini.',
  onRetry,
  children,
}) {
  if (loading) {
    return (
      <div className="py-5 text-center">
        <div
          className="spinner-border mb-3"
          style={{ color: 'var(--color-primary-green)', width: '2.25rem', height: '2.25rem' }}
          role="status"
        />
        <p className="text-muted small mb-0">Memuat informasi...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="alfadhil-card p-4 text-center mx-auto my-3"
        style={{ maxWidth: '520px', borderColor: 'rgba(185, 28, 28, 0.25)' }}
      >
        <AlertCircle size={32} className="text-danger mb-2" />
        <h6 className="fw-semibold mb-1">Terjadi Kendala Koneksi</h6>
        <p className="text-muted small mb-3">{error}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn-alfadhil-outline btn-sm">
            <RefreshCw size={15} />
            <span>Muat Ulang</span>
          </button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="alfadhil-card p-5 text-center my-2 bg-soft-gray border-0">
        <Inbox size={36} className="mb-2" style={{ color: 'var(--color-text-subtle)' }} />
        <p className="text-muted mb-0">{emptyMessage}</p>
      </div>
    );
  }

  return children;
}
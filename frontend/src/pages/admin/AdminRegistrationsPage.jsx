import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Eye,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Phone,
  X,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import DataStateWrapper from '../../components/common/DataStateWrapper.jsx';
import { adminService } from '../../services/adminService.js';
import { formatDate, buildWhatsAppUrl } from '../../utils/formatters.js';

export default function AdminRegistrationsPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [selectedItem, setSelectedItem] = useState(null);
  const [statusForm, setStatusForm] = useState({ status: 'pending', admin_notes: '' });
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, per_page: 15 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;

      const res = await adminService.getRegistrations(params);
      setItems(res.data?.data || []);
      if (res.data?.meta) setMeta(res.data.meta);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat data pendaftaran santri.');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  const openDetail = (reg) => {
    setSelectedItem(reg);
    setStatusForm({
      status: reg.status || 'pending',
      admin_notes: reg.admin_notes || '',
    });
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    setUpdatingStatus(true);
    setFeedback({ type: '', text: '' });
    try {
      await adminService.updateRegistrationStatus(selectedItem.id, statusForm);
      setFeedback({
        type: 'success',
        text: `Status pendaftaran ${selectedItem.full_name} berhasil diperbarui.`,
      });
      setSelectedItem(null);
      fetchRegistrations();
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Gagal memperbarui status pendaftaran.',
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async (reg) => {
    if (!window.confirm(`Hapus data pendaftar "${reg.full_name}" (${reg.registration_code})?`)) {
      return;
    }
    try {
      await adminService.deleteRegistration(reg.id);
      setFeedback({ type: 'success', text: 'Data pendaftaran santri berhasil dihapus.' });
      fetchRegistrations();
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Gagal menghapus data pendaftaran.',
      });
    }
  };

  return (
    <>
      {feedback.text && (
        <div
          className={`alert alert-${feedback.type} d-flex align-items-center gap-2 small mb-4`}
        >
          {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Filter & Pencarian */}
      <div className="alfadhil-card p-3 p-md-4 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-md-6">
            <div className="input-group">
              <span className="input-group-text bg-white">
                <Search size={16} className="text-muted" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="form-control"
                placeholder="Cari kode PSB, nama santri, wali, atau asal sekolah..."
              />
            </div>
          </div>

          <div className="col-md-4">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="form-select"
            >
              <option value="">Semua Status Pendaftaran</option>
              <option value="pending">Menunggu Verifikasi (Pending)</option>
              <option value="reviewed">Sedang Ditinjau (Reviewed)</option>
              <option value="accepted">Diterima (Accepted)</option>
              <option value="rejected">Ditolak (Rejected)</option>
            </select>
          </div>

          <div className="col-md-2 text-md-end small text-muted">
            Total: <strong>{meta.total}</strong> pendaftar
          </div>
        </div>
      </div>

      {/* Tabel Data Pendaftar */}
      <DataStateWrapper
        loading={loading}
        error={error}
        isEmpty={items.length === 0}
        emptyMessage="Belum ada data pendaftar calon santri yang sesuai dengan filter."
        onRetry={fetchRegistrations}
      >
        <div className="alfadhil-card overflow-hidden">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="bg-light-green">
                <tr style={{ fontSize: 'var(--text-xs)' }}>
                  <th className="py-3 px-4">Kode PSB</th>
                  <th>Nama Calon Santri</th>
                  <th>Orang Tua / WhatsApp</th>
                  <th>Program</th>
                  <th>Tanggal Daftar</th>
                  <th>Status</th>
                  <th className="text-end px-4">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map((reg) => (
                  <tr key={reg.id}>
                    <td className="px-4 fw-bold small text-success">{reg.registration_code}</td>
                    <td>
                      <div className="fw-semibold small">{reg.full_name}</div>
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {reg.gender === 'L' ? 'Laki-laki' : 'Perempuan'} &bull;{' '}
                        {reg.previous_school}
                      </span>
                    </td>
                    <td>
                      <div className="small">{reg.parent_name}</div>
                      <a
                        href={buildWhatsAppUrl(reg.whatsapp_number)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-success text-decoration-none"
                        style={{ fontSize: '0.75rem' }}
                      >
                        {reg.whatsapp_number}
                      </a>
                    </td>
                    <td className="small">{reg.educational_program?.name || '-'}</td>
                    <td className="small text-muted">{formatDate(reg.created_at)}</td>
                    <td>
                      <StatusBadge status={reg.status} />
                    </td>
                    <td className="text-end px-4 text-nowrap">
                      <button
                        type="button"
                        onClick={() => openDetail(reg)}
                        className="btn btn-sm btn-outline-success me-2"
                        title="Detail & Verifikasi Status"
                      >
                        <Eye size={14} className="me-1" />
                        <span>Tinjau</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(reg)}
                        className="btn btn-sm btn-outline-danger"
                        title="Hapus Data"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {meta.last_page > 1 && (
            <div className="p-3 border-top d-flex justify-content-between align-items-center">
              <span className="small text-muted">
                Halaman {meta.current_page} dari {meta.last_page}
              </span>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  disabled={meta.current_page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="btn btn-sm btn-outline-secondary"
                >
                  Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={meta.current_page >= meta.last_page}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn btn-sm btn-outline-secondary"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </div>
      </DataStateWrapper>

      {/* Modal Detail & Ubah Status Pendaftar */}
      {selectedItem && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1060 }}
        >
          <div
            className="bg-white rounded-4 p-4 w-100 shadow-lg overflow-auto"
            style={{ maxWidth: '640px', maxHeight: '90vh' }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <div>
                <span className="small text-success fw-bold">{selectedItem.registration_code}</span>
                <h5 className="fw-bold mb-0">{selectedItem.full_name}</h5>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="btn btn-sm btn-light rounded-circle"
              >
                <X size={18} />
              </button>
            </div>

            <div className="row g-2 small mb-4 bg-light-green p-3 rounded-3">
              <div className="col-sm-6">
                <span className="text-muted d-block">Tempat, Tanggal Lahir</span>
                <strong>
                  {selectedItem.birth_place}, {formatDate(selectedItem.birth_date)}
                </strong>
              </div>
              <div className="col-sm-6">
                <span className="text-muted d-block">Jenis Kelamin</span>
                <strong>{selectedItem.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</strong>
              </div>
              <div className="col-sm-6">
                <span className="text-muted d-block">Asal Sekolah</span>
                <strong>{selectedItem.previous_school}</strong>
              </div>
              <div className="col-sm-6">
                <span className="text-muted d-block">Program Pilihan</span>
                <strong>{selectedItem.educational_program?.name || '-'}</strong>
              </div>
              <div className="col-sm-6">
                <span className="text-muted d-block">Nama Orang Tua / Wali</span>
                <strong>{selectedItem.parent_name}</strong>
              </div>
              <div className="col-sm-6">
                <span className="text-muted d-block">Nomor WhatsApp</span>
                <a
                  href={buildWhatsAppUrl(
                    selectedItem.whatsapp_number,
                    `Assalamu’alaikum Bapak/Ibu ${selectedItem.parent_name}, kami dari Panitia PSB Pondok Pesantren AL-FADHIL menginformasikan pendaftaran ananda ${selectedItem.full_name} (${selectedItem.registration_code}).`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-success mt-1 d-inline-flex align-items-center gap-1"
                >
                  <Phone size={13} />
                  <span>Hubungi {selectedItem.whatsapp_number}</span>
                </a>
              </div>
              <div className="col-12">
                <span className="text-muted d-block">Alamat Lengkap</span>
                <strong>{selectedItem.address}</strong>
              </div>
              {selectedItem.notes && (
                <div className="col-12">
                  <span className="text-muted d-block">Catatan Pendaftar</span>
                  <strong>{selectedItem.notes}</strong>
                </div>
              )}
            </div>

            <form onSubmit={handleUpdateStatus}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Perbarui Status Pendaftaran</label>
                <select
                  value={statusForm.status}
                  onChange={(e) => setStatusForm((p) => ({ ...p, status: e.target.value }))}
                  className="form-select"
                >
                  <option value="pending">Menunggu Verifikasi (Pending)</option>
                  <option value="reviewed">Sedang Ditinjau (Reviewed)</option>
                  <option value="accepted">Diterima (Accepted)</option>
                  <option value="rejected">Ditolak (Rejected)</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="form-label">Catatan Panitia / Administrator (Internal)</label>
                <textarea
                  rows="2"
                  value={statusForm.admin_notes}
                  onChange={(e) => setStatusForm((p) => ({ ...p, admin_notes: e.target.value }))}
                  className="form-control"
                  placeholder="Contoh: Berkas lengkap, dijadwalkan wawancara hari Ahad."
                />
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="btn btn-light"
                >
                  Tutup
                </button>
                <button type="submit" className="btn-alfadhil-primary" disabled={updatingStatus}>
                  <span>{updatingStatus ? 'Menyimpan...' : 'Simpan Status'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
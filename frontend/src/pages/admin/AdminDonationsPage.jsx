import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  Eye,
  AlertCircle,
  X,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import DataStateWrapper from '../../components/common/DataStateWrapper.jsx';
import { adminService } from '../../services/adminService.js';
import { formatCurrency, formatDate, getStorageUrl } from '../../utils/formatters.js';

const CATEGORY_MAP = {
  pendidikan: 'Donasi Pendidikan Santri',
  pembangunan: 'Pembangunan & Renovasi',
  fasilitas: 'Pengadaan Fasilitas',
  sosial: 'Kegiatan Sosial & Keagamaan',
};

export default function AdminDonationsPage() {
  const [subTab, setSubTab] = useState('confirmations');
  const [programs, setPrograms] = useState([]);
  const [confirmations, setConfirmations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showProgramModal, setShowProgramModal] = useState(false);
  const [editingProgram, setEditingProgram] = useState(null);
  const [programForm, setProgramForm] = useState({
    title: '',
    category: 'pendidikan',
    description: '',
    target_amount: '',
    is_active: true,
  });
  const [coverFile, setCoverFile] = useState(null);
  const [savingProgram, setSavingProgram] = useState(false);

  const [selectedProof, setSelectedProof] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [verifying, setVerifying] = useState(false);

  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { per_page: 30 };
      if (statusFilter) params.status = statusFilter;

      const [progRes, confRes] = await Promise.all([
        adminService.getDonationPrograms(),
        adminService.getDonationConfirmations(params),
      ]);
      setPrograms(progRes.data?.data || []);
      setConfirmations(confRes.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat data donasi.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openNewProgram = () => {
    setEditingProgram(null);
    setProgramForm({
      title: '',
      category: 'pendidikan',
      description: '',
      target_amount: '',
      is_active: true,
    });
    setCoverFile(null);
    setShowProgramModal(true);
  };

  const openEditProgram = (prog) => {
    setEditingProgram(prog);
    setProgramForm({
      title: prog.title || '',
      category: prog.category || 'pendidikan',
      description: prog.description || '',
      target_amount: prog.target_amount ?? '',
      is_active: Boolean(prog.is_active),
    });
    setCoverFile(null);
    setShowProgramModal(true);
  };

  const handleSaveProgram = async (e) => {
    e.preventDefault();
    setSavingProgram(true);
    setFeedback({ type: '', text: '' });
    try {
      const fd = new FormData();
      fd.append('title', programForm.title);
      fd.append('category', programForm.category);
      fd.append('description', programForm.description);
      if (programForm.target_amount !== '' && programForm.target_amount !== null) {
        fd.append('target_amount', String(programForm.target_amount));
      }
      fd.append('is_active', programForm.is_active ? '1' : '0');
      if (coverFile) fd.append('cover_image', coverFile);

      if (editingProgram) {
        await adminService.updateDonationProgram(editingProgram.id, fd);
        setFeedback({ type: 'success', text: 'Program donasi berhasil diperbarui.' });
      } else {
        await adminService.createDonationProgram(fd);
        setFeedback({ type: 'success', text: 'Program donasi baru berhasil dibuat.' });
      }
      setShowProgramModal(false);
      loadData();
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Gagal menyimpan program donasi.',
      });
    } finally {
      setSavingProgram(false);
    }
  };

  const handleDeleteProgram = async (prog) => {
    if (!window.confirm(`Hapus program donasi "${prog.title}"?`)) return;
    try {
      await adminService.deleteDonationProgram(prog.id);
      setFeedback({ type: 'success', text: 'Program donasi berhasil dihapus.' });
      loadData();
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Gagal menghapus program donasi.',
      });
    }
  };

  const handleVerifyAction = async (status) => {
    if (!selectedProof) return;
    if (status === 'rejected' && !rejectionReason.trim()) {
      alert('Silakan tuliskan alasan penolakan konfirmasi donasi.');
      return;
    }

    setVerifying(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await adminService.verifyDonationConfirmation(selectedProof.id, {
        status,
        rejection_reason: status === 'rejected' ? rejectionReason.trim() : null,
      });
      setFeedback({
        type: 'success',
        text: res.data?.message || 'Status verifikasi donasi berhasil diperbarui.',
      });
      setSelectedProof(null);
      setRejectionReason('');
      loadData();
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Gagal memproses verifikasi donasi.',
      });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <DataStateWrapper loading={loading} error={error} onRetry={loadData}>
      {feedback.text && (
        <div
          className={`alert alert-${feedback.type} d-flex align-items-center gap-2 small mb-4`}
        >
          {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Sub-Navigasi Tab */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div className="d-flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab('confirmations')}
            className="btn btn-sm px-3 py-2 rounded-3 fw-semibold"
            style={{
              backgroundColor: subTab === 'confirmations' ? 'var(--color-deep-green)' : '#FFFFFF',
              color: subTab === 'confirmations' ? '#FFFFFF' : 'var(--color-charcoal-black)',
              border: '1px solid var(--color-border-light)',
            }}
          >
            Verifikasi Konfirmasi Masuk ({confirmations.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('programs')}
            className="btn btn-sm px-3 py-2 rounded-3 fw-semibold"
            style={{
              backgroundColor: subTab === 'programs' ? 'var(--color-deep-green)' : '#FFFFFF',
              color: subTab === 'programs' ? '#FFFFFF' : 'var(--color-charcoal-black)',
              border: '1px solid var(--color-border-light)',
            }}
          >
            Program Donasi ({programs.length})
          </button>
        </div>

        {subTab === 'programs' ? (
          <button type="button" onClick={openNewProgram} className="btn-alfadhil-primary btn-sm">
            <Plus size={16} />
            <span>Tambah Program Donasi</span>
          </button>
        ) : (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-select form-select-sm"
            style={{ width: '240px' }}
          >
            <option value="">Semua Status Konfirmasi</option>
            <option value="pending">Menunggu Verifikasi</option>
            <option value="verified">Terverifikasi</option>
            <option value="rejected">Ditolak</option>
          </select>
        )}
      </div>

      {subTab === 'confirmations' ? (
        <div className="alfadhil-card overflow-hidden">
          {confirmations.length === 0 ? (
            <div className="p-5 text-center text-muted small">
              Belum ada data konfirmasi donasi pada filter ini.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="bg-light-green">
                  <tr style={{ fontSize: 'var(--text-xs)' }}>
                    <th className="py-3 px-4">Donatur</th>
                    <th>Program Tujuan</th>
                    <th>Nominal</th>
                    <th>Tanggal</th>
                    <th>Status</th>
                    <th className="text-end px-4">Bukti & Verifikasi</th>
                  </tr>
                </thead>
                <tbody>
                  {confirmations.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4">
                        <div className="fw-semibold small">{item.donor_name}</div>
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {item.whatsapp_number}
                        </span>
                      </td>
                      <td className="small">{item.program?.title || '-'}</td>
                      <td className="fw-bold small text-success">{formatCurrency(item.amount)}</td>
                      <td className="small text-muted">{formatDate(item.created_at)}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="text-end px-4">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProof(item);
                            setRejectionReason(item.rejection_reason || '');
                          }}
                          className="btn btn-sm btn-outline-success"
                        >
                          <Eye size={14} className="me-1" />
                          <span>Periksa Bukti</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="row g-4">
          {programs.length === 0 ? (
            <div className="col-12">
              <div className="alfadhil-card p-5 text-center text-muted small">
                Belum ada program donasi. Klik <strong>Tambah Program Donasi</strong> untuk membuat
                program baru.
              </div>
            </div>
          ) : (
            programs.map((prog) => (
              <div className="col-md-6 col-lg-4" key={prog.id}>
                <div className="alfadhil-card h-100 d-flex flex-column overflow-hidden">
                  <img
                    src={getStorageUrl(prog.cover_image, prog.title)}
                    alt={prog.title}
                    style={{ height: '170px', objectFit: 'cover', width: '100%' }}
                  />
                  <div className="p-4 d-flex flex-column flex-grow-1">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="badge bg-success-subtle text-success">
                        {CATEGORY_MAP[prog.category] || prog.category}
                      </span>
                      <span
                        className={`badge ${
                          prog.is_active ? 'bg-primary-subtle text-primary' : 'bg-secondary-subtle text-secondary'
                        }`}
                      >
                        {prog.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>
                    <h6 className="fw-bold mb-2">{prog.title}</h6>
                    <p className="small text-muted flex-grow-1">{prog.description}</p>
                    <div className="bg-light-green p-2 rounded-2 small mb-3">
                      <div>
                        Terverifikasi:{' '}
                        <strong className="text-success">
                          {formatCurrency(prog.verified_amount)}
                        </strong>
                      </div>
                      {prog.target_amount && (
                        <div className="text-muted">
                          Target: {formatCurrency(prog.target_amount)}
                        </div>
                      )}
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditProgram(prog)}
                        className="btn btn-sm btn-outline-success flex-grow-1"
                      >
                        <Pencil size={14} className="me-1" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProgram(prog)}
                        className="btn btn-sm btn-outline-danger"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal Tambah / Edit Program Donasi */}
      {showProgramModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1060 }}
        >
          <div className="bg-white rounded-4 p-4 w-100 shadow-lg" style={{ maxWidth: '560px' }}>
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <h5 className="fw-bold mb-0">
                {editingProgram ? 'Edit Program Donasi' : 'Tambah Program Donasi'}
              </h5>
              <button
                type="button"
                onClick={() => setShowProgramModal(false)}
                className="btn btn-sm btn-light rounded-circle"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProgram}>
              <div className="mb-3">
                <label className="form-label">Judul Program Donasi *</label>
                <input
                  type="text"
                  value={programForm.title}
                  onChange={(e) => setProgramForm((p) => ({ ...p, title: e.target.value }))}
                  className="form-control"
                  required
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label">Kategori *</label>
                  <select
                    value={programForm.category}
                    onChange={(e) => setProgramForm((p) => ({ ...p, category: e.target.value }))}
                    className="form-select"
                  >
                    {Object.entries(CATEGORY_MAP).map(([val, lbl]) => (
                      <option key={val} value={val}>
                        {lbl}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Target Dana (Opsional, Rp)</label>
                  <input
                    type="number"
                    min="0"
                    value={programForm.target_amount}
                    onChange={(e) =>
                      setProgramForm((p) => ({ ...p, target_amount: e.target.value }))
                    }
                    className="form-control"
                    placeholder="Kosongkan jika tidak dibatasi"
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Deskripsi Program *</label>
                <textarea
                  rows="3"
                  value={programForm.description}
                  onChange={(e) => setProgramForm((p) => ({ ...p, description: e.target.value }))}
                  className="form-control"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Foto Sampul Program (Opsional, Maks 2 MB)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                  className="form-control"
                />
              </div>

              <div className="form-check mb-4">
                <input
                  type="checkbox"
                  id="don_prog_active"
                  className="form-check-input"
                  checked={programForm.is_active}
                  onChange={(e) =>
                    setProgramForm((p) => ({ ...p, is_active: e.target.checked }))
                  }
                />
                <label htmlFor="don_prog_active" className="form-check-label">
                  Program aktif dan terbuka untuk donasi
                </label>
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowProgramModal(false)}
                  className="btn btn-light"
                >
                  Batal
                </button>
                <button type="submit" className="btn-alfadhil-primary" disabled={savingProgram}>
                  <span>{savingProgram ? 'Menyimpan...' : 'Simpan Program'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Pemeriksaan Bukti Transfer & Verifikasi */}
      {selectedProof && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(0,0,0,0.65)', zIndex: 1060 }}
        >
          <div
            className="bg-white rounded-4 p-4 w-100 shadow-lg overflow-auto"
            style={{ maxWidth: '620px', maxHeight: '92vh' }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <div>
                <h5 className="fw-bold mb-0">Verifikasi Bukti Transfer Donasi</h5>
                <span className="small text-muted">{selectedProof.program?.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProof(null)}
                className="btn btn-sm btn-light rounded-circle"
              >
                <X size={18} />
              </button>
            </div>

            <div className="row g-2 small bg-light-green p-3 rounded-3 mb-3">
              <div className="col-sm-6">
                <span className="text-muted d-block">Nama Donatur</span>
                <strong>{selectedProof.donor_name}</strong>
              </div>
              <div className="col-sm-6">
                <span className="text-muted d-block">Nominal Konfirmasi</span>
                <strong className="text-success fs-6">
                  {formatCurrency(selectedProof.amount)}
                </strong>
              </div>
              <div className="col-sm-6">
                <span className="text-muted d-block">WhatsApp / Email</span>
                <strong>
                  {selectedProof.whatsapp_number}{' '}
                  {selectedProof.email ? `(${selectedProof.email})` : ''}
                </strong>
              </div>
              <div className="col-sm-6">
                <span className="text-muted d-block">Status Saat Ini</span>
                <StatusBadge status={selectedProof.status} />
              </div>
              {selectedProof.message && (
                <div className="col-12">
                  <span className="text-muted d-block">Doa / Pesan Donatur</span>
                  <em>“{selectedProof.message}”</em>
                </div>
              )}
            </div>

            <div className="text-center bg-dark rounded-3 p-2 mb-3">
              <img
                src={getStorageUrl(selectedProof.transfer_proof, 'Bukti Transfer')}
                alt="Bukti Transfer Donatur"
                className="img-fluid rounded-2"
                style={{ maxHeight: '300px', objectFit: 'contain' }}
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">
                Alasan Penolakan (Wajib diisi hanya jika tombol Tolak ditekan)
              </label>
              <input
                type="text"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="form-control form-control-sm"
                placeholder="Contoh: Mutasi dana belum masuk atau bukti buram"
              />
            </div>

            <div className="d-flex flex-wrap justify-content-end gap-2 pt-2 border-top">
              <button
                type="button"
                disabled={verifying}
                onClick={() => handleVerifyAction('rejected')}
                className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
              >
                <XCircle size={15} />
                <span>Tolak</span>
              </button>
              <button
                type="button"
                disabled={verifying}
                onClick={() => handleVerifyAction('verified')}
                className="btn-alfadhil-primary btn-sm"
              >
                <CheckCircle2 size={15} />
                <span>{verifying ? 'Memproses...' : 'Verifikasi & Hitung ke Total Dana'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </DataStateWrapper>
  );
}
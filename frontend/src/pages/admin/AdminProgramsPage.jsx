import React, { useState, useEffect } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Calendar,
  X,
} from 'lucide-react';
import DataStateWrapper from '../../components/common/DataStateWrapper.jsx';
import { adminService } from '../../services/adminService.js';

const EMPTY_PROGRAM = {
  name: '',
  level: '',
  short_description: '',
  description: '',
  duration: '',
  is_active: true,
  sort_order: 1,
};

function extractArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
}

export default function AdminProgramsPage() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [programForm, setProgramForm] = useState(EMPTY_PROGRAM);
  const [showFormModal, setShowFormModal] = useState(false);
  const [savingProgram, setSavingProgram] = useState(false);

  const [regInfo, setRegInfo] = useState({
    title: '',
    academic_year: '',
    schedule_info: '',
    requirements: [],
    fee_info: '',
    contact_person: '',
    is_open: true,
  });
  const [savingRegInfo, setSavingRegInfo] = useState(false);

  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const getProgramsFn =
        adminService.getPrograms || adminService.getEducationalPrograms;
      const [progRes, regRes] = await Promise.all([
        getProgramsFn(),
        adminService.getRegistrationInfo(),
      ]);

      setPrograms(extractArray(progRes?.data));

      const rawReg = regRes?.data?.data ?? regRes?.data;
      const r = Array.isArray(rawReg) ? rawReg[0] : rawReg;
      if (r && typeof r === 'object') {
        setRegInfo({
          title: r.title || '',
          academic_year: r.academic_year || '',
          schedule_info: r.schedule_info || '',
          requirements: Array.isArray(r.requirements) ? r.requirements : [],
          fee_info: r.fee_info || '',
          contact_person: r.contact_person || '',
          is_open: Boolean(r.is_open),
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat data program pendidikan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const safePrograms = Array.isArray(programs) ? programs : [];

  const openCreateModal = () => {
    setEditingId(null);
    setProgramForm({ ...EMPTY_PROGRAM, sort_order: safePrograms.length + 1 });
    setShowFormModal(true);
  };

  const openEditModal = (prog) => {
    setEditingId(prog.id);
    setProgramForm({
      name: prog.name || '',
      level: prog.level || '',
      short_description: prog.short_description || '',
      description: prog.description || '',
      duration: prog.duration || '',
      is_active: Boolean(prog.is_active),
      sort_order: prog.sort_order ?? 1,
    });
    setShowFormModal(true);
  };

  const handleSaveProgram = async (e) => {
    e.preventDefault();
    setSavingProgram(true);
    setFeedback({ type: '', text: '' });
    try {
      if (editingId) {
        await adminService.updateProgram(editingId, programForm);
        setFeedback({ type: 'success', text: 'Program pendidikan berhasil diperbarui.' });
      } else {
        await adminService.createProgram(programForm);
        setFeedback({ type: 'success', text: 'Program pendidikan baru berhasil ditambahkan.' });
      }
      setShowFormModal(false);
      fetchAll();
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Gagal menyimpan program pendidikan.',
      });
    } finally {
      setSavingProgram(false);
    }
  };

  const handleDeleteProgram = async (prog) => {
    if (!window.confirm(`Hapus program pendidikan "${prog.name}"?`)) return;
    try {
      await adminService.deleteProgram(prog.id);
      setFeedback({ type: 'success', text: 'Program pendidikan berhasil dihapus.' });
      fetchAll();
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Gagal menghapus program pendidikan.',
      });
    }
  };

  const handleSaveRegInfo = async (e) => {
    e.preventDefault();
    setSavingRegInfo(true);
    setFeedback({ type: '', text: '' });
    try {
      await adminService.updateRegistrationInfo({
        ...regInfo,
        requirements: regInfo.requirements.filter((r) => r.trim() !== ''),
      });
      setFeedback({
        type: 'success',
        text: 'Informasi Penerimaan Santri Baru (PSB) berhasil diperbarui.',
      });
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Gagal memperbarui informasi pendaftaran.',
      });
    } finally {
      setSavingRegInfo(false);
    }
  };

  return (
    <DataStateWrapper loading={loading} error={error} onRetry={fetchAll}>
      {feedback.text && (
        <div
          className={`alert alert-${feedback.type} d-flex align-items-center gap-2 small mb-4`}
        >
          {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Bagian 1: Daftar Program Pendidikan */}
      <div className="alfadhil-card p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <BookOpen size={20} className="text-success" />
              <span>Daftar Program Pendidikan</span>
            </h5>
            <p className="small text-muted mb-0">
              Program aktif akan tampil di Beranda, Informasi Pondok, dan opsi formulir pendaftaran.
            </p>
          </div>
          <button type="button" onClick={openCreateModal} className="btn-alfadhil-primary btn-sm">
            <Plus size={16} />
            <span>Tambah Program</span>
          </button>
        </div>

        {safePrograms.length === 0 ? (
          <div className="p-4 text-center bg-soft-gray rounded-3 text-muted small">
            Belum ada program pendidikan. Klik tombol <strong>Tambah Program</strong> untuk memulai.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="bg-light-green">
                <tr style={{ fontSize: 'var(--text-xs)' }}>
                  <th>Urutan</th>
                  <th>Nama Program & Jenjang</th>
                  <th>Durasi</th>
                  <th>Status</th>
                  <th className="text-end">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {safePrograms.map((prog) => (
                  <tr key={prog.id}>
                    <td className="fw-semibold">{prog.sort_order}</td>
                    <td>
                      <div className="fw-semibold">{prog.name}</div>
                      <span className="small text-muted">{prog.level || '-'}</span>
                    </td>
                    <td className="small">{prog.duration || '-'}</td>
                    <td>
                      <span
                        className={`badge ${
                          prog.is_active
                            ? 'bg-success-subtle text-success'
                            : 'bg-secondary-subtle text-secondary'
                        }`}
                      >
                        {prog.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="text-end text-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(prog)}
                        className="btn btn-sm btn-outline-success me-2"
                        title="Edit Program"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProgram(prog)}
                        className="btn btn-sm btn-outline-danger"
                        title="Hapus Program"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bagian 2: Pengaturan Informasi Pendaftaran Santri Baru */}
      <form onSubmit={handleSaveRegInfo} className="alfadhil-card p-4 p-md-5">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 pb-3 border-bottom">
          <div>
            <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <Calendar size={20} className="text-success" />
              <span>Pengaturan Informasi Pendaftaran Santri Baru (PSB)</span>
            </h5>
            <p className="small text-muted mb-0">
              Atur status buka/tutup pendaftaran online, jadwal, persyaratan berkas, dan biaya.
            </p>
          </div>
          <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              id="reg_is_open"
              checked={regInfo.is_open}
              onChange={(e) => setRegInfo((p) => ({ ...p, is_open: e.target.checked }))}
            />
            <label className="form-check-label fw-semibold" htmlFor="reg_is_open">
              {regInfo.is_open ? 'Pendaftaran Dibuka' : 'Pendaftaran Ditutup'}
            </label>
          </div>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-md-8">
            <label className="form-label">Judul Pengumuman PSB *</label>
            <input
              type="text"
              value={regInfo.title}
              onChange={(e) => setRegInfo((p) => ({ ...p, title: e.target.value }))}
              className="form-control"
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label">Tahun Ajaran *</label>
            <input
              type="text"
              value={regInfo.academic_year}
              onChange={(e) => setRegInfo((p) => ({ ...p, academic_year: e.target.value }))}
              className="form-control"
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Informasi Jadwal Pendaftaran</label>
            <textarea
              rows="4"
              value={regInfo.schedule_info}
              onChange={(e) => setRegInfo((p) => ({ ...p, schedule_info: e.target.value }))}
              className="form-control"
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Informasi Biaya Pendidikan</label>
            <textarea
              rows="4"
              value={regInfo.fee_info}
              onChange={(e) => setRegInfo((p) => ({ ...p, fee_info: e.target.value }))}
              className="form-control"
            />
          </div>
          <div className="col-12">
            <label className="form-label">Kontak Panitia Pendaftaran</label>
            <input
              type="text"
              value={regInfo.contact_person}
              onChange={(e) => setRegInfo((p) => ({ ...p, contact_person: e.target.value }))}
              className="form-control"
            />
          </div>
          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <label className="form-label mb-0">Daftar Persyaratan Berkas</label>
              <button
                type="button"
                onClick={() =>
                  setRegInfo((p) => ({ ...p, requirements: [...p.requirements, ''] }))
                }
                className="btn btn-sm btn-outline-success"
              >
                <Plus size={14} className="me-1" />
                Tambah Syarat
              </button>
            </div>
            {regInfo.requirements.map((req, idx) => (
              <div className="input-group mb-2" key={idx}>
                <input
                  type="text"
                  value={req}
                  onChange={(e) => {
                    const copy = [...regInfo.requirements];
                    copy[idx] = e.target.value;
                    setRegInfo((p) => ({ ...p, requirements: copy }));
                  }}
                  className="form-control"
                />
                <button
                  type="button"
                  onClick={() =>
                    setRegInfo((p) => ({
                      ...p,
                      requirements: p.requirements.filter((_, i) => i !== idx),
                    }))
                  }
                  className="btn btn-outline-danger"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-alfadhil-primary" disabled={savingRegInfo}>
          <Save size={16} />
          <span>{savingRegInfo ? 'Menyimpan...' : 'Simpan Informasi PSB'}</span>
        </button>
      </form>

      {/* Modal Tambah / Edit Program Pendidikan */}
      {showFormModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1060 }}
        >
          <div className="bg-white rounded-4 p-4 w-100 shadow-lg" style={{ maxWidth: '580px' }}>
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <h5 className="fw-bold mb-0">
                {editingId ? 'Edit Program Pendidikan' : 'Tambah Program Pendidikan'}
              </h5>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="btn btn-sm btn-light rounded-circle"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProgram}>
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label">Nama Program *</label>
                  <input
                    type="text"
                    value={programForm.name}
                    onChange={(e) => setProgramForm((p) => ({ ...p, name: e.target.value }))}
                    className="form-control"
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Urutan Tampil</label>
                  <input
                    type="number"
                    min="0"
                    value={programForm.sort_order}
                    onChange={(e) =>
                      setProgramForm((p) => ({ ...p, sort_order: Number(e.target.value) }))
                    }
                    className="form-control"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Jenjang / Kategori</label>
                  <input
                    type="text"
                    value={programForm.level}
                    onChange={(e) => setProgramForm((p) => ({ ...p, level: e.target.value }))}
                    className="form-control"
                    placeholder="Contoh: Tahfidz / Diniyah / MTs"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Durasi Pendidikan</label>
                  <input
                    type="text"
                    value={programForm.duration}
                    onChange={(e) => setProgramForm((p) => ({ ...p, duration: e.target.value }))}
                    className="form-control"
                    placeholder="Contoh: 3 Tahun"
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Ringkasan Singkat</label>
                  <input
                    type="text"
                    value={programForm.short_description}
                    onChange={(e) =>
                      setProgramForm((p) => ({ ...p, short_description: e.target.value }))
                    }
                    className="form-control"
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Deskripsi Lengkap Kurikulum</label>
                  <textarea
                    rows="3"
                    value={programForm.description}
                    onChange={(e) =>
                      setProgramForm((p) => ({ ...p, description: e.target.value }))
                    }
                    className="form-control"
                  />
                </div>
                <div className="col-12">
                  <div className="form-check">
                    <input
                      type="checkbox"
                      id="prog_active"
                      className="form-check-input"
                      checked={programForm.is_active}
                      onChange={(e) =>
                        setProgramForm((p) => ({ ...p, is_active: e.target.checked }))
                      }
                    />
                    <label htmlFor="prog_active" className="form-check-label">
                      Tampilkan program ini di website publik
                    </label>
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="btn btn-light"
                >
                  Batal
                </button>
                <button type="submit" className="btn-alfadhil-primary" disabled={savingProgram}>
                  <Save size={15} />
                  <span>{savingProgram ? 'Menyimpan...' : 'Simpan Program'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DataStateWrapper>
  );
}
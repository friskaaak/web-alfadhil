import React, { useState, useEffect } from 'react';
import {
  Save,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Building2,
  Landmark,
  Phone,
  Users,
  ListChecks,
} from 'lucide-react';
import DataStateWrapper from '../../components/common/DataStateWrapper.jsx';
import { adminService } from '../../services/adminService.js';
import { getStorageUrl } from '../../utils/formatters.js';

export default function AdminProfilePage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [activeTab, setActiveTab] = useState('identitas');

  const [form, setForm] = useState({
    name: '',
    tagline: '',
    short_description: '',
    full_description: '',
    history: '',
    vision: '',
    mission: [],
    educational_goals: [],
    advantages: [],
    facilities: [],
    daily_activities: [],
    leadership_staff: [],
    address: '',
    whatsapp: '',
    email: '',
    instagram: '',
    facebook: '',
    google_maps_embed: '',
    bank_name: '',
    bank_account_number: '',
    bank_account_holder: '',
  });

  const [mediaPaths, setMediaPaths] = useState({
    hero_image: null,
    profile_image: null,
    qris_image: null,
  });

  const [mediaFiles, setMediaFiles] = useState({
    hero_image: null,
    profile_image: null,
    qris_image: null,
  });

  const [saving, setSaving] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadProfile = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await adminService.getPondokProfile();
      const d = res.data?.data ?? res.data;
      setForm({
        name: d.name || '',
        tagline: d.tagline || '',
        short_description: d.short_description || '',
        full_description: d.full_description || '',
        history: d.history || '',
        vision: d.vision || '',
        mission: Array.isArray(d.mission) ? d.mission : [],
        educational_goals: Array.isArray(d.educational_goals) ? d.educational_goals : [],
        advantages: Array.isArray(d.advantages) ? d.advantages : [],
        facilities: Array.isArray(d.facilities) ? d.facilities : [],
        daily_activities: Array.isArray(d.daily_activities) ? d.daily_activities : [],
        leadership_staff: Array.isArray(d.leadership_staff) ? d.leadership_staff : [],
        address: d.address || '',
        whatsapp: d.whatsapp || '',
        email: d.email || '',
        instagram: d.instagram || '',
        facebook: d.facebook || '',
        google_maps_embed: d.google_maps_embed || '',
        bank_name: d.bank_name || '',
        bank_account_number: d.bank_account_number || '',
        bank_account_holder: d.bank_account_holder || '',
      });
      setMediaPaths({
        hero_image: d.hero_image || null,
        profile_image: d.profile_image || null,
        qris_image: d.qris_image || null,
      });
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Gagal memuat profil pondok.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const updateStringArray = (field, index, val) => {
    setForm((prev) => {
      const copy = [...prev[field]];
      copy[index] = val;
      return { ...prev, [field]: copy };
    });
  };

  const addStringArray = (field) => {
    setForm((prev) => ({ ...prev, [field]: [...prev[field], ''] }));
  };

  const removeStringArray = (field, index) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, idx) => idx !== index),
    }));
  };

  const updateObjectArray = (field, index, key, val) => {
    setForm((prev) => {
      const copy = [...prev[field]];
      copy[index] = { ...copy[index], [key]: val };
      return { ...prev, [field]: copy };
    });
  };

  const addObjectArray = (field, template) => {
    setForm((prev) => ({ ...prev, [field]: [...prev[field], template] }));
  };

  const removeObjectArray = (field, index) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, idx) => idx !== index),
    }));
  };

  const handleSaveText = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setSaving(true);

    try {
      const cleanedPayload = {
        ...form,
        mission: form.mission.filter((m) => m.trim() !== ''),
        educational_goals: form.educational_goals.filter((g) => g.trim() !== ''),
        advantages: form.advantages.filter((a) => a.title?.trim()),
        facilities: form.facilities.filter((f) => f.name?.trim()),
        daily_activities: form.daily_activities.filter(
          (d) => d.time?.trim() && d.activity?.trim()
        ),
        leadership_staff: form.leadership_staff.filter(
          (s) => s.name?.trim() && s.role?.trim()
        ),
      };

      const res = await adminService.updatePondokProfile(cleanedPayload);
      setSuccessMsg(res.data?.message || 'Profil pondok berhasil diperbarui.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          'Gagal menyimpan perubahan. Pastikan seluruh kolom wajib terisi.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUploadMedia = async (e) => {
    e.preventDefault();
    if (!mediaFiles.hero_image && !mediaFiles.profile_image && !mediaFiles.qris_image) {
      setErrorMsg('Pilih minimal satu file gambar terlebih dahulu sebelum mengunggah.');
      return;
    }

    setSuccessMsg('');
    setErrorMsg('');
    setUploadingMedia(true);

    try {
      const formData = new FormData();
      if (mediaFiles.hero_image) formData.append('hero_image', mediaFiles.hero_image);
      if (mediaFiles.profile_image) formData.append('profile_image', mediaFiles.profile_image);
      if (mediaFiles.qris_image) formData.append('qris_image', mediaFiles.qris_image);

      const res = await adminService.uploadPondokImage(formData);
      const updated = res.data?.data ?? res.data;
      setMediaPaths({
        hero_image: updated.hero_image || null,
        profile_image: updated.profile_image || null,
        qris_image: updated.qris_image || null,
      });
      setMediaFiles({ hero_image: null, profile_image: null, qris_image: null });
      setSuccessMsg('Foto dokumentasi profil dan/atau QRIS berhasil diperbarui.');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Gagal mengunggah gambar profil.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const TABS = [
    { id: 'identitas', label: 'Identitas & Sejarah', icon: Building2 },
    { id: 'visi-misi', label: 'Visi, Misi & Keunggulan', icon: ListChecks },
    { id: 'fasilitas-pengasuh', label: 'Fasilitas, Jadwal & Pengasuh', icon: Users },
    { id: 'kontak-rekening', label: 'Kontak, Peta & Rekening', icon: Landmark },
    { id: 'media-foto', label: 'Foto Hero, Profil & QRIS', icon: Phone },
  ];

  return (
    <DataStateWrapper loading={loading} error={loadError} onRetry={loadProfile}>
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

      {/* Navigasi Tab */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="btn btn-sm px-3 py-2 rounded-3 fw-semibold d-inline-flex align-items-center gap-2"
              style={{
                backgroundColor: active ? 'var(--color-deep-green)' : '#FFFFFF',
                color: active ? '#FFFFFF' : 'var(--color-charcoal-black)',
                border: active
                  ? '1px solid var(--color-deep-green)'
                  : '1px solid var(--color-border-light)',
              }}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'media-foto' ? (
        <form onSubmit={handleUploadMedia} className="alfadhil-card p-4 p-md-5">
          <h5 className="fw-bold mb-1">Unggah Foto Utama, Profil, & QRIS Donasi</h5>
          <p className="small text-muted mb-4">
            Format gambar yang didukung: JPG, JPEG, PNG, atau WEBP (maksimal 2–3 MB per file).
          </p>

          <div className="row g-4 mb-4">
            <div className="col-md-4">
              <label className="form-label fw-semibold">Foto Hero Beranda</label>
              <div className="border rounded-3 p-2 mb-2 bg-light text-center">
                <img
                  src={getStorageUrl(mediaPaths.hero_image, 'Foto Hero')}
                  alt="Hero Pondok"
                  className="img-fluid rounded-2"
                  style={{ height: '160px', objectFit: 'cover', width: '100%' }}
                />
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="form-control form-control-sm"
                onChange={(e) =>
                  setMediaFiles((p) => ({ ...p, hero_image: e.target.files?.[0] || null }))
                }
              />
            </div>

            <div className="col-md-4">
              <label className="form-label fw-semibold">Foto Halaman Informasi Pondok</label>
              <div className="border rounded-3 p-2 mb-2 bg-light text-center">
                <img
                  src={getStorageUrl(mediaPaths.profile_image, 'Foto Profil')}
                  alt="Profil Pondok"
                  className="img-fluid rounded-2"
                  style={{ height: '160px', objectFit: 'cover', width: '100%' }}
                />
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="form-control form-control-sm"
                onChange={(e) =>
                  setMediaFiles((p) => ({ ...p, profile_image: e.target.files?.[0] || null }))
                }
              />
            </div>

            <div className="col-md-4">
              <label className="form-label fw-semibold">Gambar QRIS Donasi (Opsional)</label>
              <div className="border rounded-3 p-2 mb-2 bg-light text-center">
                <img
                  src={getStorageUrl(mediaPaths.qris_image, 'QRIS Resmi')}
                  alt="QRIS Pondok"
                  className="img-fluid rounded-2"
                  style={{ height: '160px', objectFit: 'contain', width: '100%' }}
                />
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="form-control form-control-sm"
                onChange={(e) =>
                  setMediaFiles((p) => ({ ...p, qris_image: e.target.files?.[0] || null }))
                }
              />
            </div>
          </div>

          <button type="submit" className="btn-alfadhil-primary" disabled={uploadingMedia}>
            <Upload size={16} />
            <span>{uploadingMedia ? 'Mengunggah Media...' : 'Simpan & Unggah Foto'}</span>
          </button>
        </form>
      ) : (
        <form onSubmit={handleSaveText} className="alfadhil-card p-4 p-md-5">
          {activeTab === 'identitas' && (
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Nama Pondok Pesantren *</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleFieldChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Tagline Utama</label>
                <input
                  type="text"
                  name="tagline"
                  value={form.tagline}
                  onChange={handleFieldChange}
                  className="form-control"
                />
              </div>
              <div className="col-12">
                <label className="form-label">Deskripsi Singkat (Tampil di Beranda & Footer)</label>
                <textarea
                  name="short_description"
                  rows="3"
                  value={form.short_description}
                  onChange={handleFieldChange}
                  className="form-control"
                />
              </div>
              <div className="col-12">
                <label className="form-label">Profil Lengkap Pondok Pesantren</label>
                <textarea
                  name="full_description"
                  rows="5"
                  value={form.full_description}
                  onChange={handleFieldChange}
                  className="form-control"
                />
              </div>
              <div className="col-12">
                <label className="form-label">
                  Sejarah Pondok Pesantren (Pisahkan tiap tonggak sejarah dengan baris baru / Enter)
                </label>
                <textarea
                  name="history"
                  rows="5"
                  value={form.history}
                  onChange={handleFieldChange}
                  className="form-control"
                />
              </div>
            </div>
          )}

          {activeTab === 'visi-misi' && (
            <div className="d-flex flex-column gap-4">
              <div>
                <label className="form-label fw-semibold">Visi Pondok Pesantren</label>
                <textarea
                  name="vision"
                  rows="3"
                  value={form.vision}
                  onChange={handleFieldChange}
                  className="form-control"
                />
              </div>

              <div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label fw-semibold mb-0">Butir Misi Pondok</label>
                  <button
                    type="button"
                    onClick={() => addStringArray('mission')}
                    className="btn btn-sm btn-outline-success"
                  >
                    <Plus size={14} className="me-1" />
                    Tambah Misi
                  </button>
                </div>
                {form.mission.map((item, idx) => (
                  <div className="input-group mb-2" key={idx}>
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => updateStringArray('mission', idx, e.target.value)}
                      className="form-control"
                      placeholder={`Butir misi ke-${idx + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeStringArray('mission', idx)}
                      className="btn btn-outline-danger"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label fw-semibold mb-0">Tujuan Pendidikan</label>
                  <button
                    type="button"
                    onClick={() => addStringArray('educational_goals')}
                    className="btn btn-sm btn-outline-success"
                  >
                    <Plus size={14} className="me-1" />
                    Tambah Tujuan
                  </button>
                </div>
                {form.educational_goals.map((item, idx) => (
                  <div className="input-group mb-2" key={idx}>
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => updateStringArray('educational_goals', idx, e.target.value)}
                      className="form-control"
                    />
                    <button
                      type="button"
                      onClick={() => removeStringArray('educational_goals', idx)}
                      className="btn btn-outline-danger"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label fw-semibold mb-0">Keunggulan Pondok (Beranda)</label>
                  <button
                    type="button"
                    onClick={() => addObjectArray('advantages', { title: '', description: '' })}
                    className="btn btn-sm btn-outline-success"
                  >
                    <Plus size={14} className="me-1" />
                    Tambah Keunggulan
                  </button>
                </div>
                {form.advantages.map((adv, idx) => (
                  <div className="row g-2 mb-2 align-items-center" key={idx}>
                    <div className="col-md-4">
                      <input
                        type="text"
                        value={adv.title || ''}
                        onChange={(e) =>
                          updateObjectArray('advantages', idx, 'title', e.target.value)
                        }
                        className="form-control"
                        placeholder="Judul keunggulan"
                      />
                    </div>
                    <div className="col-md-7">
                      <input
                        type="text"
                        value={adv.description || ''}
                        onChange={(e) =>
                          updateObjectArray('advantages', idx, 'description', e.target.value)
                        }
                        className="form-control"
                        placeholder="Deskripsi singkat"
                      />
                    </div>
                    <div className="col-md-1 text-end">
                      <button
                        type="button"
                        onClick={() => removeObjectArray('advantages', idx)}
                        className="btn btn-outline-danger w-100"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'fasilitas-pengasuh' && (
            <div className="d-flex flex-column gap-4">
              <div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label fw-semibold mb-0">Fasilitas Pondok</label>
                  <button
                    type="button"
                    onClick={() => addObjectArray('facilities', { name: '', description: '' })}
                    className="btn btn-sm btn-outline-success"
                  >
                    <Plus size={14} className="me-1" />
                    Tambah Fasilitas
                  </button>
                </div>
                {form.facilities.map((fac, idx) => (
                  <div className="row g-2 mb-2" key={idx}>
                    <div className="col-md-4">
                      <input
                        type="text"
                        value={fac.name || ''}
                        onChange={(e) =>
                          updateObjectArray('facilities', idx, 'name', e.target.value)
                        }
                        className="form-control"
                        placeholder="Nama fasilitas"
                      />
                    </div>
                    <div className="col-md-7">
                      <input
                        type="text"
                        value={fac.description || ''}
                        onChange={(e) =>
                          updateObjectArray('facilities', idx, 'description', e.target.value)
                        }
                        className="form-control"
                        placeholder="Keterangan fasilitas"
                      />
                    </div>
                    <div className="col-md-1">
                      <button
                        type="button"
                        onClick={() => removeObjectArray('facilities', idx)}
                        className="btn btn-outline-danger w-100"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label fw-semibold mb-0">Jadwal Kegiatan Harian Santri</label>
                  <button
                    type="button"
                    onClick={() => addObjectArray('daily_activities', { time: '', activity: '' })}
                    className="btn btn-sm btn-outline-success"
                  >
                    <Plus size={14} className="me-1" />
                    Tambah Jadwal
                  </button>
                </div>
                {form.daily_activities.map((act, idx) => (
                  <div className="row g-2 mb-2" key={idx}>
                    <div className="col-md-4">
                      <input
                        type="text"
                        value={act.time || ''}
                        onChange={(e) =>
                          updateObjectArray('daily_activities', idx, 'time', e.target.value)
                        }
                        className="form-control"
                        placeholder="Contoh: 04.00 - 05.30"
                      />
                    </div>
                    <div className="col-md-7">
                      <input
                        type="text"
                        value={act.activity || ''}
                        onChange={(e) =>
                          updateObjectArray('daily_activities', idx, 'activity', e.target.value)
                        }
                        className="form-control"
                        placeholder="Agenda kegiatan santri"
                      />
                    </div>
                    <div className="col-md-1">
                      <button
                        type="button"
                        onClick={() => removeObjectArray('daily_activities', idx)}
                        className="btn btn-outline-danger w-100"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label fw-semibold mb-0">Pengasuh & Tenaga Pengajar</label>
                  <button
                    type="button"
                    onClick={() =>
                      addObjectArray('leadership_staff', { name: '', role: '', bio: '' })
                    }
                    className="btn btn-sm btn-outline-success"
                  >
                    <Plus size={14} className="me-1" />
                    Tambah Pengasuh / Pengajar
                  </button>
                </div>
                {form.leadership_staff.map((st, idx) => (
                  <div className="row g-2 mb-2" key={idx}>
                    <div className="col-md-4">
                      <input
                        type="text"
                        value={st.name || ''}
                        onChange={(e) =>
                          updateObjectArray('leadership_staff', idx, 'name', e.target.value)
                        }
                        className="form-control"
                        placeholder="Nama lengkap & gelar"
                      />
                    </div>
                    <div className="col-md-3">
                      <input
                        type="text"
                        value={st.role || ''}
                        onChange={(e) =>
                          updateObjectArray('leadership_staff', idx, 'role', e.target.value)
                        }
                        className="form-control"
                        placeholder="Jabatan (mis. Pengasuh)"
                      />
                    </div>
                    <div className="col-md-4">
                      <input
                        type="text"
                        value={st.bio || ''}
                        onChange={(e) =>
                          updateObjectArray('leadership_staff', idx, 'bio', e.target.value)
                        }
                        className="form-control"
                        placeholder="Keterangan singkat (opsional)"
                      />
                    </div>
                    <div className="col-md-1">
                      <button
                        type="button"
                        onClick={() => removeObjectArray('leadership_staff', idx)}
                        className="btn btn-outline-danger w-100"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'kontak-rekening' && (
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label">Alamat Lengkap Pondok Pesantren</label>
                <textarea
                  name="address"
                  rows="2"
                  value={form.address}
                  onChange={handleFieldChange}
                  className="form-control"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Nomor WhatsApp Resmi</label>
                <input
                  type="text"
                  name="whatsapp"
                  value={form.whatsapp}
                  onChange={handleFieldChange}
                  className="form-control"
                  placeholder="Contoh: 081234567890"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Email Resmi Pondok</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleFieldChange}
                  className="form-control"
                  placeholder="info@alfadhil.ponpes.id"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Username / URL Instagram</label>
                <input
                  type="text"
                  name="instagram"
                  value={form.instagram}
                  onChange={handleFieldChange}
                  className="form-control"
                  placeholder="@ponpesalfadhil"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Username / URL Facebook</label>
                <input
                  type="text"
                  name="facebook"
                  value={form.facebook}
                  onChange={handleFieldChange}
                  className="form-control"
                />
              </div>
              <div className="col-12">
                <label className="form-label">
                  Embed Google Maps (Tempelkan kode iframe atau URL https://www.google.com/maps/embed...)
                </label>
                <textarea
                  name="google_maps_embed"
                  rows="2"
                  value={form.google_maps_embed}
                  onChange={handleFieldChange}
                  className="form-control"
                />
              </div>

              <div className="col-12 pt-3">
                <h6 className="fw-bold border-bottom pb-2">Rekening Resmi Penyaluran Donasi</h6>
              </div>
              <div className="col-md-4">
                <label className="form-label">Nama Bank</label>
                <input
                  type="text"
                  name="bank_name"
                  value={form.bank_name}
                  onChange={handleFieldChange}
                  className="form-control"
                  placeholder="Contoh: Bank Syariah Indonesia (BSI)"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Nomor Rekening</label>
                <input
                  type="text"
                  name="bank_account_number"
                  value={form.bank_account_number}
                  onChange={handleFieldChange}
                  className="form-control"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Atas Nama Pemilik Rekening</label>
                <input
                  type="text"
                  name="bank_account_holder"
                  value={form.bank_account_holder}
                  onChange={handleFieldChange}
                  className="form-control"
                />
              </div>
            </div>
          )}

          <div className="pt-4 mt-4 border-top">
            <button type="submit" className="btn-alfadhil-primary" disabled={saving}>
              <Save size={16} />
              <span>{saving ? 'Menyimpan Perubahan...' : 'Simpan Profil Pondok'}</span>
            </button>
          </div>
        </form>
      )}
    </DataStateWrapper>
  );
}
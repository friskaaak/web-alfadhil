import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Trash2,
  Upload,
  FolderPlus,
  CheckCircle2,
  AlertCircle,
  Calendar,
  X,
} from 'lucide-react';
import DataStateWrapper from '../../components/common/DataStateWrapper.jsx';
import { adminService } from '../../services/adminService.js';
import { getStorageUrl, formatDate } from '../../utils/formatters.js';

export default function AdminGalleryPage() {
  const [categories, setCategories] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [newCategoryName, setNewCategoryName] = useState('');
  const [addingCat, setAddingCat] = useState(false);

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [photoForm, setPhotoForm] = useState({
    gallery_category_id: '',
    title: '',
    description: '',
    event_date: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { per_page: 24 };
      if (selectedCat) params.category_id = selectedCat;

      const [catRes, photoRes] = await Promise.all([
        adminService.getGalleryCategories(),
        adminService.getGalleryPhotos(params),
      ]);
      const cats = catRes.data?.data || [];
      setCategories(cats);
      setPhotos(photoRes.data?.data || []);
      if (cats.length > 0 && !photoForm.gallery_category_id) {
        setPhotoForm((p) => ({ ...p, gallery_category_id: String(cats[0].id) }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat data galeri.');
    } finally {
      setLoading(false);
    }
  }, [selectedCat, photoForm.gallery_category_id]);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setAddingCat(true);
    setFeedback({ type: '', text: '' });
    try {
      await adminService.createGalleryCategory({ name: newCategoryName.trim() });
      setNewCategoryName('');
      setFeedback({ type: 'success', text: 'Kategori galeri baru berhasil ditambahkan.' });
      loadGallery();
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Gagal menambah kategori galeri.',
      });
    } finally {
      setAddingCat(false);
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Hapus kategori "${cat.name}"?`)) return;
    try {
      await adminService.deleteGalleryCategory(cat.id);
      setFeedback({ type: 'success', text: 'Kategori galeri berhasil dihapus.' });
      loadGallery();
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Kategori tidak dapat dihapus.',
      });
    }
  };

  const handleUploadPhoto = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      setFeedback({ type: 'danger', text: 'Silakan pilih file foto terlebih dahulu.' });
      return;
    }

    setUploading(true);
    setFeedback({ type: '', text: '' });
    try {
      const fd = new FormData();
      fd.append('gallery_category_id', photoForm.gallery_category_id);
      fd.append('title', photoForm.title.trim());
      if (photoForm.description.trim()) fd.append('description', photoForm.description.trim());
      if (photoForm.event_date) fd.append('event_date', photoForm.event_date);
      fd.append('image', imageFile);

      await adminService.uploadGalleryPhoto(fd);
      setShowUploadModal(false);
      setPhotoForm((p) => ({ ...p, title: '', description: '', event_date: '' }));
      setImageFile(null);
      setFeedback({ type: 'success', text: 'Foto dokumentasi acara berhasil dipublikasikan.' });
      loadGallery();
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Gagal mengunggah foto galeri.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = async (photo) => {
    if (!window.confirm(`Hapus foto "${photo.title}" dari galeri?`)) return;
    try {
      await adminService.deleteGalleryPhoto(photo.id);
      setFeedback({ type: 'success', text: 'Foto galeri berhasil dihapus.' });
      loadGallery();
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Gagal menghapus foto galeri.',
      });
    }
  };

  return (
    <DataStateWrapper loading={loading} error={error} onRetry={loadGallery}>
      {feedback.text && (
        <div
          className={`alert alert-${feedback.type} d-flex align-items-center gap-2 small mb-4`}
        >
          {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Manajemen Kategori Galeri */}
      <div className="alfadhil-card p-4 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-lg-5">
            <form onSubmit={handleAddCategory} className="input-group input-group-sm">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="form-control"
                placeholder="Nama kategori baru (mis. Kajian Ramadhan)"
              />
              <button type="submit" className="btn btn-success" disabled={addingCat}>
                <FolderPlus size={15} className="me-1" />
                <span>Tambah Kategori</span>
              </button>
            </form>
          </div>
          <div className="col-lg-7 d-flex flex-wrap gap-2">
            {categories.map((cat) => (
              <span
                key={cat.id}
                className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-light-green border small"
              >
                <span>
                  {cat.name} ({cat.photos_count ?? 0})
                </span>
                {cat.photos_count === 0 && (
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    className="btn btn-link p-0 text-danger lh-1"
                    title="Hapus Kategori Kosong"
                  >
                    <X size={13} />
                  </button>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Filter & Tombol Upload */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <select
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value)}
          className="form-select form-select-sm"
          style={{ width: '250px' }}
        >
          <option value="">Semua Kategori Galeri</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setShowUploadModal(true)}
          className="btn-alfadhil-primary btn-sm"
        >
          <Plus size={16} />
          <span>Unggah Foto Kegiatan</span>
        </button>
      </div>

      {/* Grid Foto Galeri */}
      {photos.length === 0 ? (
        <div className="alfadhil-card p-5 text-center text-muted small">
          Belum ada foto dokumentasi pada kategori ini. Klik <strong>Unggah Foto Kegiatan</strong>{' '}
          untuk menambahkan.
        </div>
      ) : (
        <div className="row g-4">
          {photos.map((photo) => (
            <div className="col-sm-6 col-md-4 col-lg-3" key={photo.id}>
              <div className="alfadhil-card h-100 d-flex flex-column overflow-hidden">
                <img
                  src={getStorageUrl(photo.image_path, photo.title)}
                  alt={photo.title}
                  style={{ height: '175px', objectFit: 'cover', width: '100%' }}
                />
                <div className="p-3 d-flex flex-column flex-grow-1">
                  <span className="badge bg-success-subtle text-success align-self-start mb-2">
                    {photo.category?.name || '-'}
                  </span>
                  <h6 className="fw-bold small mb-1">{photo.title}</h6>
                  {photo.event_date && (
                    <div className="text-muted mb-2" style={{ fontSize: '0.73rem' }}>
                      <Calendar size={12} className="me-1" />
                      {formatDate(photo.event_date)}
                    </div>
                  )}
                  <p className="small text-muted flex-grow-1 mb-3">{photo.description}</p>
                  <button
                    type="button"
                    onClick={() => handleDeletePhoto(photo)}
                    className="btn btn-sm btn-outline-danger w-100"
                  >
                    <Trash2 size={14} className="me-1" />
                    <span>Hapus Foto</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Upload Foto */}
      {showUploadModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1060 }}
        >
          <div className="bg-white rounded-4 p-4 w-100 shadow-lg" style={{ maxWidth: '520px' }}>
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <h5 className="fw-bold mb-0">Unggah Dokumentasi Kegiatan</h5>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="btn btn-sm btn-light rounded-circle"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUploadPhoto}>
              <div className="mb-3">
                <label className="form-label">Kategori Acara *</label>
                <select
                  value={photoForm.gallery_category_id}
                  onChange={(e) =>
                    setPhotoForm((p) => ({ ...p, gallery_category_id: e.target.value }))
                  }
                  className="form-select"
                  required
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Judul Foto / Kegiatan *</label>
                <input
                  type="text"
                  value={photoForm.title}
                  onChange={(e) => setPhotoForm((p) => ({ ...p, title: e.target.value }))}
                  className="form-control"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Tanggal Pelaksanaan (Opsional)</label>
                <input
                  type="date"
                  value={photoForm.event_date}
                  onChange={(e) => setPhotoForm((p) => ({ ...p, event_date: e.target.value }))}
                  className="form-control"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Keterangan Singkat (Opsional)</label>
                <textarea
                  rows="2"
                  value={photoForm.description}
                  onChange={(e) => setPhotoForm((p) => ({ ...p, description: e.target.value }))}
                  className="form-control"
                />
              </div>

              <div className="mb-4">
                <label className="form-label">File Foto (JPG/PNG/WEBP, Maks 3 MB) *</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="form-control"
                  required
                />
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="btn btn-light"
                >
                  Batal
                </button>
                <button type="submit" className="btn-alfadhil-primary" disabled={uploading}>
                  <Upload size={15} />
                  <span>{uploading ? 'Mengunggah...' : 'Publikasikan Foto'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DataStateWrapper>
  );
}
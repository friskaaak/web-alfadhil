import React, { useState, useEffect, useCallback } from 'react';
import { Calendar, X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataStateWrapper from '../../components/common/DataStateWrapper.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { publicService } from '../../services/publicService.js';
import { getStorageUrl, formatDate } from '../../utils/formatters.js';

export default function GalleryPage() {
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [page, setPage] = useState(1);
  const [photos, setPhotos] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loadingPhotos, setLoadingPhotos] = useState(true);
  const [photoError, setPhotoError] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const { data: categories } = useFetch(() => publicService.getGalleryCategories(), []);
  const categoryList = Array.isArray(categories) ? categories : [];

  const fetchPhotos = useCallback(async () => {
    setLoadingPhotos(true);
    setPhotoError(null);
    try {
      const params = { page, per_page: 12 };
      if (selectedCategoryId) {
        params.category_id = selectedCategoryId;
      }
      const res = await publicService.getGalleryPhotos(params);
      setPhotos(res.data?.data || []);
      if (res.data?.meta) {
        setMeta(res.data.meta);
      }
    } catch (err) {
      setPhotoError(
        err.response?.data?.message || 'Gagal memuat dokumentasi galeri dari server.'
      );
    } finally {
      setLoadingPhotos(false);
    }
  }, [page, selectedCategoryId]);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  const handleSelectCategory = (catId) => {
    setSelectedCategoryId(catId);
    setPage(1);
  };

  // Navigasi Keyboard untuk Lightbox
  useEffect(() => {
    if (lightboxIndex === null) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev + 1) % photos.length);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev - 1 + photos.length) % photos.length);
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, photos.length]);

  const activeLightboxPhoto = lightboxIndex !== null ? photos[lightboxIndex] : null;

  return (
    <>
      <PageHeader
        title="Galeri Dokumentasi Acara"
        subtitle="Arsip dokumentasi kegiatan harian, pengajian, haflah, perlombaan, dan aktivitas santri Pondok Pesantren AL-FADHIL."
        breadcrumb="Galeri Acara"
      />

      <section className="section-py">
        <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
          {/* Filter Kategori */}
          <div className="d-flex flex-wrap gap-2 mb-4 pb-2">
            <button
              type="button"
              onClick={() => handleSelectCategory('')}
              className="btn btn-sm px-3 py-2 rounded-pill fw-semibold"
              style={{
                backgroundColor:
                  selectedCategoryId === '' ? 'var(--color-deep-green)' : 'var(--color-soft-gray)',
                color: selectedCategoryId === '' ? '#FFFFFF' : 'var(--color-charcoal-black)',
                border:
                  selectedCategoryId === ''
                    ? '1px solid var(--color-deep-green)'
                    : '1px solid var(--color-border-light)',
              }}
            >
              Semua Kategori
            </button>

            {categoryList.map((cat) => {
              const isSelected = String(selectedCategoryId) === String(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(String(cat.id))}
                  className="btn btn-sm px-3 py-2 rounded-pill fw-semibold d-inline-flex align-items-center gap-2"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--color-deep-green)'
                      : 'var(--color-soft-gray)',
                    color: isSelected ? '#FFFFFF' : 'var(--color-charcoal-black)',
                    border: isSelected
                      ? '1px solid var(--color-deep-green)'
                      : '1px solid var(--color-border-light)',
                  }}
                >
                  <span>{cat.name}</span>
                  {typeof cat.photos_count === 'number' && (
                    <span
                      className="badge rounded-pill"
                      style={{
                        backgroundColor: isSelected
                          ? 'rgba(255,255,255,0.2)'
                          : 'rgba(20, 83, 45, 0.12)',
                        color: isSelected ? '#FFFFFF' : 'var(--color-deep-green)',
                      }}
                    >
                      {cat.photos_count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Grid Foto Galeri */}
          <DataStateWrapper
            loading={loadingPhotos}
            error={photoError}
            isEmpty={photos.length === 0}
            emptyMessage="Belum ada foto dokumentasi pada kategori ini. Administrator dapat mengunggah foto melalui Dashboard Admin."
            onRetry={fetchPhotos}
          >
            <div className="row g-4">
              {photos.map((photo, index) => (
                <div className="col-sm-6 col-lg-4" key={photo.id}>
                  <article
                    onClick={() => setLightboxIndex(index)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setLightboxIndex(index);
                    }}
                    className="alfadhil-card alfadhil-card-hover overflow-hidden h-100 d-flex flex-column"
                    style={{ cursor: 'pointer' }}
                  >
                    <div
                      className="position-relative overflow-hidden"
                      style={{ aspectRatio: '4 / 3' }}
                    >
                      <img
                        src={getStorageUrl(photo.image_path, photo.title)}
                        alt={photo.title}
                        loading="lazy"
                        className="w-100 h-100"
                        style={{
                          objectFit: 'cover',
                          transition: 'transform 0.35s ease',
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.transform = 'scale(1.04)';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.transform = 'scale(1)';
                        }}
                      />
                      <span
                        className="position-absolute top-0 end-0 m-3 p-2 rounded-circle text-white"
                        style={{ backgroundColor: 'rgba(20, 83, 45, 0.78)' }}
                        aria-hidden="true"
                      >
                        <ZoomIn size={16} />
                      </span>
                    </div>

                    <div className="p-3 p-md-4 d-flex flex-column flex-grow-1">
                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                        {photo.category?.name && (
                          <span
                            className="px-2 py-1 rounded-2 fw-semibold"
                            style={{
                              fontSize: '0.7rem',
                              backgroundColor: 'var(--color-light-green)',
                              color: 'var(--color-deep-green)',
                            }}
                          >
                            {photo.category.name}
                          </span>
                        )}
                        {photo.event_date && (
                          <span
                            className="d-inline-flex align-items-center gap-1"
                            style={{
                              fontSize: 'var(--text-xs)',
                              color: 'var(--color-text-subtle)',
                            }}
                          >
                            <Calendar size={12} />
                            <span>{formatDate(photo.event_date)}</span>
                          </span>
                        )}
                      </div>

                      <h6 className="mb-1">{photo.title}</h6>
                      {photo.description && (
                        <p
                          className="small mb-0"
                          style={{
                            color: 'var(--color-text-muted)',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {photo.description}
                        </p>
                      )}
                    </div>
                  </article>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {meta.last_page > 1 && (
              <div className="d-flex justify-content-center align-items-center gap-2 mt-5">
                <button
                  type="button"
                  disabled={meta.current_page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="btn-alfadhil-outline btn-sm"
                >
                  <ChevronLeft size={16} />
                  <span>Sebelumnya</span>
                </button>
                <span className="small text-muted px-3">
                  Halaman {meta.current_page} dari {meta.last_page}
                </span>
                <button
                  type="button"
                  disabled={meta.current_page >= meta.last_page}
                  onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                  className="btn-alfadhil-outline btn-sm"
                >
                  <span>Berikutnya</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </DataStateWrapper>
        </div>
      </section>

      {/* MODAL LIGHTBOX */}
      {activeLightboxPhoto && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            backgroundColor: 'rgba(15, 23, 18, 0.9)',
            zIndex: 1060,
          }}
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxPhoto.title}
        >
          <div
            className="bg-white rounded-4 overflow-hidden shadow-lg position-relative w-100"
            style={{ maxWidth: '880px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="btn btn-dark position-absolute top-0 end-0 m-3 rounded-circle p-2"
              style={{ zIndex: 10 }}
              aria-label="Tutup pratinjau foto"
            >
              <X size={20} />
            </button>

            <div className="bg-dark position-relative text-center">
              <img
                src={getStorageUrl(
                  activeLightboxPhoto.image_path,
                  activeLightboxPhoto.title
                )}
                alt={activeLightboxPhoto.title}
                className="img-fluid"
                style={{ maxHeight: '65vh', objectFit: 'contain' }}
              />

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) => (prev - 1 + photos.length) % photos.length)
                    }
                    className="btn btn-light position-absolute top-50 start-0 translate-middle-y ms-3 rounded-circle p-2 shadow"
                    aria-label="Foto sebelumnya"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((prev) => (prev + 1) % photos.length)}
                    className="btn btn-light position-absolute top-50 end-0 translate-middle-y me-3 rounded-circle p-2 shadow"
                    aria-label="Foto berikutnya"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            <div className="p-4">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                {activeLightboxPhoto.category?.name && (
                  <span
                    className="px-2 py-1 rounded-2 fw-semibold"
                    style={{
                      fontSize: 'var(--text-xs)',
                      backgroundColor: 'var(--color-light-green)',
                      color: 'var(--color-deep-green)',
                    }}
                  >
                    {activeLightboxPhoto.category.name}
                  </span>
                )}
                {activeLightboxPhoto.event_date && (
                  <span className="small text-muted d-inline-flex align-items-center gap-1">
                    <Calendar size={14} />
                    <span>{formatDate(activeLightboxPhoto.event_date)}</span>
                  </span>
                )}
              </div>
              <h4 className="mb-2">{activeLightboxPhoto.title}</h4>
              {activeLightboxPhoto.description && (
                <p className="mb-0 text-muted small">{activeLightboxPhoto.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
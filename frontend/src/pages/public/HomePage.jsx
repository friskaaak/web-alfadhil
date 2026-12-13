import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Award,
  Users,
  Calendar,
  Clock,
} from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import IslamicDivider from '../../components/common/IslamicDivider.jsx';
import DataStateWrapper from '../../components/common/DataStateWrapper.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { publicService } from '../../services/publicService.js';
import { getStorageUrl, formatDate, formatCurrency } from '../../utils/formatters.js';

const ADVANTAGE_ICONS = [BookOpen, Sparkles, HeartHandshake, ShieldCheck, Award, Users];

export default function HomePage() {
  const { profile } = useOutletContext() || {};

  const { data: programs, loading: loadingPrograms } = useFetch(
    () => publicService.getEducationalPrograms(),
    []
  );

  const { data: galleryRes, loading: loadingGallery } = useFetch(
    () => publicService.getGalleryPhotos({ limit: 3 }),
    []
  );

  const { data: donations } = useFetch(
    () => publicService.getDonationPrograms(),
    []
  );

  const galleryPhotos = Array.isArray(galleryRes) ? galleryRes : galleryRes?.data || [];
  const programList = Array.isArray(programs) ? programs : [];
  const donationList = Array.isArray(donations) ? donations : [];

  const advantages =
    Array.isArray(profile?.advantages) && profile.advantages.length > 0
      ? profile.advantages
      : [
          {
            title: 'Pendidikan Agama Islam',
            description: 'Kajian ilmu syar’i terstruktur sebagai fondasi pemahaman keislaman santri.',
          },
          {
            title: "Pembelajaran Al-Qur'an",
            description: 'Pembinaan tahsin, tilawah, dan tahfidz Al-Qur’an secara bertahap dan terukur.',
          },
          {
            title: 'Pembentukan Akhlak',
            description: 'Penanaman adab kepada guru, orang tua, sesama santri, dan masyarakat.',
          },
          {
            title: 'Kedisiplinan Santri',
            description: 'Pembiasaan tata tertib ibadah, belajar, dan manajemen waktu harian.',
          },
          {
            title: 'Lingkungan Religius',
            description: 'Suasana asrama kondusif yang mendukung pembiasaan amal saleh sehari-hari.',
          },
          {
            title: 'Pengembangan Potensi',
            description: 'Pembinaan keterampilan komunikasi, dakwah, dan kepemimpinan santri.',
          },
        ];

  return (
    <>
      {/* 4.1 HERO SECTION */}
      <section
        className="bg-islamic-lattice"
        style={{ paddingTop: '4.5rem', paddingBottom: '4.5rem' }}
      >
        <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <div className="section-eyebrow">Pondok Pesantren AL-FADHIL</div>
              <h1
                className="mb-4"
                style={{
                  fontSize: 'var(--text-hero)',
                  color: 'var(--color-charcoal-black)',
                }}
              >
                Menanamkan Ilmu, Membentuk Akhlak, Membangun Generasi Masa Depan.
              </h1>
              <p
                className="mb-4 pb-1"
                style={{
                  fontSize: 'var(--text-lg)',
                  color: 'var(--color-text-muted)',
                  maxWidth: '610px',
                }}
              >
                Pondok Pesantren AL-FADHIL hadir sebagai tempat menimba ilmu, memperdalam
                nilai-nilai Islam, dan membentuk generasi yang berilmu, berakhlak mulia,
                serta bermanfaat bagi masyarakat.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <Link to="/informasi-pondok" className="btn-alfadhil-primary">
                  <span>Kenali AL-FADHIL</span>
                  <ArrowRight size={17} />
                </Link>
                <Link to="/cara-mendaftar" className="btn-alfadhil-outline">
                  <span>Informasi Pendaftaran</span>
                </Link>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="arch-photo-frame mx-auto" style={{ maxWidth: '440px' }}>
                <img
                  src={getStorageUrl(profile?.hero_image, 'Pondok Pesantren AL-FADHIL')}
                  alt="Lingkungan dan Arsitektur Pondok Pesantren AL-FADHIL"
                  className="w-100 d-block"
                  style={{ height: '480px', objectFit: 'cover' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <IslamicDivider />

      {/* 4.2 PROFIL SINGKAT */}
      <section className="section-py pt-4">
        <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
          <div className="row align-items-center g-5">
            <div className="col-lg-5">
              <div
                className="position-relative rounded-4 overflow-hidden"
                style={{
                  boxShadow: 'var(--shadow-md)',
                  border: '1px solid var(--color-border-green)',
                }}
              >
                <img
                  src={getStorageUrl(profile?.profile_image, 'Profil AL-FADHIL')}
                  alt="Dokumentasi Pondok Pesantren AL-FADHIL"
                  loading="lazy"
                  className="w-100 d-block"
                  style={{ height: '380px', objectFit: 'cover' }}
                />
              </div>
            </div>

            <div className="col-lg-7">
              <SectionHeader
                eyebrow="Profil Singkat"
                title="Mengenal Pondok Pesantren AL-FADHIL"
              />
              <p style={{ color: 'var(--color-text-muted)' }}>
                {profile?.short_description ||
                  'Informasi profil singkat Pondok Pesantren AL-FADHIL dapat dikelola secara langsung oleh administrator melalui sistem manajemen konten.'}
              </p>
              {profile?.history && (
                <p style={{ color: 'var(--color-text-muted)' }}>
                  {String(profile.history).slice(0, 260)}
                  {String(profile.history).length > 260 ? '...' : ''}
                </p>
              )}
              <div className="pt-2">
                <Link to="/informasi-pondok" className="btn-alfadhil-primary">
                  <span>Selengkapnya</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4.3 KEUNGGULAN PONDOK */}
      <section className="section-py bg-light-green">
        <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
          <SectionHeader
            align="center"
            eyebrow="Nilai & Pembinaan"
            title="Keunggulan Pondok Pesantren"
            subtitle="Pilar pembinaan santri yang memadukan kedalaman ilmu agama, adab keseharian, dan kesiapan berkontribusi di tengah umat."
          />

          <div className="row g-4">
            {advantages.map((item, idx) => {
              const IconComponent = ADVANTAGE_ICONS[idx % ADVANTAGE_ICONS.length];
              return (
                <div className="col-md-6 col-lg-4" key={idx}>
                  <div className="alfadhil-card alfadhil-card-hover h-100 p-4">
                    <div
                      className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3"
                      style={{
                        width: '48px',
                        height: '48px',
                        backgroundColor: 'var(--color-light-green)',
                        color: 'var(--color-deep-green)',
                        border: '1px solid var(--color-border-green)',
                      }}
                    >
                      <IconComponent size={22} />
                    </div>
                    <h5 className="mb-2">{item.title}</h5>
                    <p
                      className="mb-0"
                      style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}
                    >
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4.4 PROGRAM PENDIDIKAN */}
      <section className="section-py">
        <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 mb-md-5 gap-3">
            <SectionHeader
              eyebrow="Kurikulum & Jenjang"
              title="Program Pendidikan"
              subtitle="Program pendidikan resmi yang diselenggarakan di Pondok Pesantren AL-FADHIL."
              className="mb-0"
            />
            <Link to="/informasi-pondok" className="btn-alfadhil-outline flex-shrink-0">
              <span>Detail Kurikulum</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <DataStateWrapper
            loading={loadingPrograms}
            isEmpty={programList.length === 0}
            emptyMessage="Daftar program pendidikan resmi akan segera ditampilkan setelah diperbarui oleh administrator."
          >
            <div className="d-flex flex-column gap-3">
              {programList.map((program, index) => (
                <div
                  key={program.id}
                  className="alfadhil-card alfadhil-card-hover p-4"
                  style={{ borderLeft: '4px solid var(--color-primary-green)' }}
                >
                  <div className="row align-items-center g-3">
                    <div className="col-lg-4">
                      <div className="d-flex align-items-center gap-3">
                        <span
                          className="font-heading fw-bold"
                          style={{ fontSize: '1.5rem', color: 'var(--color-gold-yellow)' }}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <div>
                          {program.level && (
                            <span
                              className="d-inline-block text-uppercase fw-semibold mb-1"
                              style={{
                                fontSize: '0.7rem',
                                letterSpacing: '0.08em',
                                color: 'var(--color-emerald-green)',
                              }}
                            >
                              {program.level}
                            </span>
                          )}
                          <h5 className="mb-0">{program.name}</h5>
                        </div>
                      </div>
                    </div>

                    <div className="col-lg-6">
                      <p
                        className="mb-0"
                        style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}
                      >
                        {program.short_description || program.description}
                      </p>
                    </div>

                    <div className="col-lg-2 text-lg-end">
                      {program.duration && (
                        <span
                          className="d-inline-flex align-items-center gap-1 px-3 py-1 rounded-pill"
                          style={{
                            backgroundColor: 'var(--color-light-green)',
                            color: 'var(--color-deep-green)',
                            fontSize: 'var(--text-xs)',
                            fontWeight: 600,
                          }}
                        >
                          <Clock size={13} />
                          <span>{program.duration}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </DataStateWrapper>
        </div>
      </section>

      {/* 4.5 KEGIATAN PONDOK (GALERI TERBARU) */}
      <section className="section-py bg-soft-gray">
        <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 mb-md-5 gap-3">
            <SectionHeader
              eyebrow="Dokumentasi Santri"
              title="Kegiatan Pondok Terbaru"
              subtitle="Rekam jejak aktivitas pendidikan, pengajian, dan pembinaan karakter di lingkungan pesantren."
              className="mb-0"
            />
            <Link to="/galeri" className="btn-alfadhil-primary flex-shrink-0">
              <span>Lihat Semua Galeri</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <DataStateWrapper
            loading={loadingGallery}
            isEmpty={galleryPhotos.length === 0}
            emptyMessage="Dokumentasi foto kegiatan terbaru belum diunggah oleh administrator."
          >
            <div className="row g-4">
              {galleryPhotos.map((photo) => (
                <div className="col-md-6 col-lg-4" key={photo.id}>
                  <Link to="/galeri" className="text-decoration-none">
                    <article className="alfadhil-card alfadhil-card-hover overflow-hidden h-100">
                      <div style={{ aspectRatio: '4 / 3', overflow: 'hidden' }}>
                        <img
                          src={getStorageUrl(photo.image_path, photo.title)}
                          alt={photo.title}
                          loading="lazy"
                          className="w-100 h-100"
                          style={{ objectFit: 'cover', transition: 'transform 0.35s ease' }}
                        />
                      </div>
                      <div className="p-3 p-md-4">
                        {photo.event_date && (
                          <div
                            className="d-flex align-items-center gap-1 mb-2"
                            style={{ fontSize: 'var(--text-xs)', color: 'var(--color-emerald-green)' }}
                          >
                            <Calendar size={13} />
                            <span>{formatDate(photo.event_date)}</span>
                          </div>
                        )}
                        <h6 className="mb-1 text-dark">{photo.title}</h6>
                        {photo.description && (
                          <p
                            className="mb-0 text-truncate"
                            style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}
                          >
                            {photo.description}
                          </p>
                        )}
                      </div>
                    </article>
                  </Link>
                </div>
              ))}
            </div>
          </DataStateWrapper>
        </div>
      </section>

      {/* 4.6 INFORMASI PENDAFTARAN CTA */}
      <section className="section-py bg-deep-green bg-islamic-lattice-light">
        <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <div className="section-eyebrow" style={{ color: '#EAB308' }}>
                Penerimaan Santri Baru
              </div>
              <h2 className="text-white mb-3" style={{ fontSize: 'var(--text-3xl)' }}>
                Mulai Perjalanan Menuntut Ilmu Bersama AL-FADHIL.
              </h2>
              <p
                className="mb-0"
                style={{
                  color: 'rgba(255, 255, 255, 0.85)',
                  fontSize: 'var(--text-lg)',
                  maxWidth: '640px',
                }}
              >
                Pelajari tahapan pendaftaran, persyaratan berkas, serta jadwal penerimaan
                santri baru secara lengkap dan transparan.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end">
              <Link to="/cara-mendaftar" className="btn-alfadhil-gold">
                <span>Lihat Cara Pendaftaran</span>
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4.7 DONASI */}
      <section className="section-py bg-light-green">
        <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
          <div
            className="alfadhil-card p-4 p-md-5"
            style={{ borderTop: '4px solid var(--color-gold-yellow)' }}
          >
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <div className="section-eyebrow">Infaq & Dukungan Pendidikan</div>
                <h2 className="mb-3" style={{ fontSize: 'var(--text-2xl)' }}>
                  Berbagi Kebaikan, Mendukung Pendidikan.
                </h2>
                <p className="mb-3" style={{ color: 'var(--color-text-muted)', maxWidth: '640px' }}>
                  Partisipasi Anda membantu kelancaran pendidikan santri, pemeliharaan sarana
                  belajar, serta pengembangan fasilitas Pondok Pesantren AL-FADHIL.
                </p>
                {donationList.length > 0 && (
                  <div className="d-flex flex-wrap gap-3">
                    {donationList.slice(0, 2).map((prog) => (
                      <div
                        key={prog.id}
                        className="px-3 py-2 rounded-3"
                        style={{
                          backgroundColor: 'var(--color-light-green)',
                          border: '1px solid var(--color-border-green)',
                          fontSize: 'var(--text-xs)',
                        }}
                      >
                        <strong className="d-block text-dark">{prog.title}</strong>
                        <span style={{ color: 'var(--color-primary-green)' }}>
                          Terkumpul (Terverifikasi): {formatCurrency(prog.verified_amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="col-lg-4 text-lg-end">
                <Link to="/donasi" className="btn-alfadhil-primary">
                  <span>Salurkan Donasi</span>
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckCircle2, Clock, Building2, UserCheck, BookOpen } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import DataStateWrapper from '../../components/common/DataStateWrapper.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { publicService } from '../../services/publicService.js';
import { getStorageUrl } from '../../utils/formatters.js';

export default function AboutPage() {
  const { profile, profileLoading, refetchProfile } = useOutletContext() || {};
  const { data: programs, loading: loadingPrograms } = useFetch(
    () => publicService.getEducationalPrograms(),
    []
  );

  const programList = Array.isArray(programs) ? programs : [];
  const missions = Array.isArray(profile?.mission) ? profile.mission : [];
  const goals = Array.isArray(profile?.educational_goals) ? profile.educational_goals : [];
  const facilities = Array.isArray(profile?.facilities) ? profile.facilities : [];
  const dailyActivities = Array.isArray(profile?.daily_activities) ? profile.daily_activities : [];
  const staffList = Array.isArray(profile?.leadership_staff) ? profile.leadership_staff : [];

  const historyParagraphs = profile?.history
    ? String(profile.history)
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <>
      <PageHeader
        title="Informasi Pondok Pesantren"
        subtitle="Mengenal lebih dekat profil kelembagaan, sejarah, visi misi, program pendidikan, fasilitas, dan pembinaan santri AL-FADHIL."
        breadcrumb="Informasi Pondok"
      />

      <DataStateWrapper loading={profileLoading} onRetry={refetchProfile}>
        {/* 1. PROFIL PONDOK PESANTREN */}
        <section className="section-py">
          <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
            <div className="row align-items-center g-5">
              <div className="col-lg-7">
                <SectionHeader
                  eyebrow="Profil Kelembagaan"
                  title={profile?.name || 'Pondok Pesantren AL-FADHIL'}
                />
                <div style={{ color: 'var(--color-text-muted)', whiteSpace: 'pre-line' }}>
                  {profile?.full_description ||
                    profile?.short_description ||
                    'Profil lengkap Pondok Pesantren AL-FADHIL belum diperbarui oleh administrator.'}
                </div>
              </div>
              <div className="col-lg-5">
                <div className="arch-photo-frame mx-auto" style={{ maxWidth: '420px' }}>
                  <img
                    src={getStorageUrl(profile?.profile_image, 'Pondok Pesantren AL-FADHIL')}
                    alt="Gedung dan Lingkungan Pondok Pesantren AL-FADHIL"
                    className="w-100 d-block"
                    style={{ height: '420px', objectFit: 'cover' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. SEJARAH PONDOK (TIMELINE) */}
        <section className="section-py bg-light-green">
          <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
            <SectionHeader
              eyebrow="Perjalanan & Dedikasi"
              title="Sejarah Pondok Pesantren"
              subtitle="Tonggak perjalanan berdirinya Pondok Pesantren AL-FADHIL dalam mengabdi pada pendidikan Islam."
            />

            {historyParagraphs.length > 0 ? (
              <div
                className="position-relative ps-4 ms-2"
                style={{ borderLeft: '2px solid var(--color-primary-green)' }}
              >
                {historyParagraphs.map((paragraph, index) => (
                  <div key={index} className="position-relative mb-4 pb-1">
                    <span
                      className="position-absolute rounded-circle"
                      style={{
                        width: '14px',
                        height: '14px',
                        backgroundColor: 'var(--color-gold-yellow)',
                        border: '3px solid var(--color-deep-green)',
                        left: '-32px',
                        top: '5px',
                      }}
                    />
                    <div className="alfadhil-card p-4">
                      <p className="mb-0" style={{ color: 'var(--color-charcoal-black)' }}>
                        {paragraph}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="alfadhil-card p-4">
                <p className="text-muted mb-0">
                  Catatan sejarah pondok pesantren sedang dalam tahap penyusunan oleh pengasuh dan administrator.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* 3. VISI, MISI, DAN 4. TUJUAN PENDIDIKAN */}
        <section className="section-py">
          <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
            <SectionHeader
              align="center"
              eyebrow="Arah & Cita-Cita"
              title="Visi, Misi & Tujuan Pendidikan"
            />

            <div
              className="bg-deep-green bg-islamic-lattice-light rounded-4 p-4 p-md-5 text-center mb-5"
              style={{ borderBottom: '4px solid var(--color-gold-yellow)' }}
            >
              <span
                className="text-uppercase fw-semibold d-block mb-2"
                style={{ fontSize: 'var(--text-xs)', letterSpacing: '0.14em', color: '#EAB308' }}
              >
                Visi Pondok Pesantren
              </span>
              <blockquote
                className="font-heading text-white mb-0 mx-auto"
                style={{ fontSize: 'var(--text-2xl)', maxWidth: '820px', lineHeight: 1.45 }}
              >
                “{profile?.vision || 'Visi resmi pondok pesantren akan ditampilkan setelah diperbarui administrator.'}”
              </blockquote>
            </div>

            <div className="row g-4">
              <div className="col-lg-6">
                <div className="alfadhil-card h-100 p-4 p-md-5">
                  <h4 className="mb-4 pb-2 border-bottom">Misi Pondok Pesantren</h4>
                  {missions.length > 0 ? (
                    <ol className="ps-3 d-flex flex-column gap-3 mb-0">
                      {missions.map((item, i) => (
                        <li key={i} style={{ color: 'var(--color-text-muted)' }}>
                          {item}
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="text-muted mb-0">Poin misi belum diperbarui oleh administrator.</p>
                  )}
                </div>
              </div>

              <div className="col-lg-6">
                <div className="alfadhil-card h-100 p-4 p-md-5">
                  <h4 className="mb-4 pb-2 border-bottom">Tujuan Pendidikan</h4>
                  {goals.length > 0 ? (
                    <ul className="list-unstyled d-flex flex-column gap-3 mb-0">
                      {goals.map((item, i) => (
                        <li key={i} className="d-flex align-items-start gap-2">
                          <CheckCircle2
                            size={19}
                            className="flex-shrink-0 mt-1"
                            style={{ color: 'var(--color-emerald-green)' }}
                          />
                          <span style={{ color: 'var(--color-text-muted)' }}>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted mb-0">Tujuan pendidikan belum diperbarui oleh administrator.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. PROGRAM PENDIDIKAN */}
        <section className="section-py bg-soft-gray">
          <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
            <SectionHeader
              eyebrow="Akademik & Diniyah"
              title="Program Pendidikan"
              subtitle="Struktur program pembinaan keilmuan yang diselenggarakan untuk santri."
            />

            <DataStateWrapper
              loading={loadingPrograms}
              isEmpty={programList.length === 0}
              emptyMessage="Data program pendidikan resmi belum tersedia."
            >
              <div className="row g-4">
                {programList.map((prog) => (
                  <div className="col-md-6" key={prog.id}>
                    <div className="alfadhil-card h-100 p-4">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <div className="d-inline-flex align-items-center gap-2 text-success fw-semibold small">
                          <BookOpen size={16} />
                          <span>{prog.level || 'Program Pondok'}</span>
                        </div>
                        {prog.duration && (
                          <span className="badge bg-light text-dark border">{prog.duration}</span>
                        )}
                      </div>
                      <h5 className="mb-2">{prog.name}</h5>
                      <p
                        className="mb-0"
                        style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}
                      >
                        {prog.description || prog.short_description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </DataStateWrapper>
          </div>
        </section>

        {/* 6. FASILITAS PONDOK & 7. KEGIATAN SANTRI */}
        <section className="section-py">
          <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
            <div className="row g-5">
              <div className="col-lg-6">
                <SectionHeader eyebrow="Sarana & Prasarana" title="Fasilitas Pondok" />
                {facilities.length > 0 ? (
                  <div className="d-flex flex-column gap-3">
                    {facilities.map((fac, idx) => (
                      <div key={idx} className="alfadhil-card p-3 p-md-4 d-flex align-items-start gap-3">
                        <div
                          className="p-2 rounded-3 flex-shrink-0"
                          style={{
                            backgroundColor: 'var(--color-light-green)',
                            color: 'var(--color-deep-green)',
                          }}
                        >
                          <Building2 size={20} />
                        </div>
                        <div>
                          <h6 className="mb-1">{fac.name || fac}</h6>
                          {fac.description && (
                            <p className="mb-0 small text-muted">{fac.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="alfadhil-card p-4 bg-soft-gray border-0">
                    <p className="text-muted mb-0">
                      Daftar fasilitas pondok belum diperbarui oleh administrator.
                    </p>
                  </div>
                )}
              </div>

              <div className="col-lg-6">
                <SectionHeader eyebrow="Kedisiplinan Harian" title="Kegiatan Santri" />
                {dailyActivities.length > 0 ? (
                  <div className="alfadhil-card overflow-hidden">
                    <div className="table-responsive">
                      <table className="table mb-0 align-middle">
                        <thead style={{ backgroundColor: 'var(--color-deep-green)', color: '#FFFFFF' }}>
                          <tr>
                            <th className="py-3 px-4" style={{ width: '36%' }}>
                              Waktu
                            </th>
                            <th className="py-3 px-4">Agenda Pembinaan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dailyActivities.map((act, idx) => (
                            <tr
                              key={idx}
                              style={{
                                backgroundColor: idx % 2 === 1 ? 'var(--color-light-green)' : '#FFFFFF',
                              }}
                            >
                              <td className="py-3 px-4 fw-semibold small text-nowrap">
                                <span className="d-inline-flex align-items-center gap-1 text-success">
                                  <Clock size={14} />
                                  {act.time || '-'}
                                </span>
                              </td>
                              <td className="py-3 px-4 small">{act.activity || act}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="alfadhil-card p-4 bg-soft-gray border-0">
                    <p className="text-muted mb-0">
                      Jadwal kegiatan harian santri belum diperbarui oleh administrator.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 8. PENGASUH DAN TENAGA PENGAJAR */}
        <section className="section-py bg-light-green">
          <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
            <SectionHeader
              align="center"
              eyebrow="Struktur Pembina"
              title="Pengasuh dan Tenaga Pengajar"
              subtitle="Para pengasuh dan asatidz yang membimbing keilmuan serta akhlak santri di Pondok Pesantren AL-FADHIL."
            />

            {staffList.length > 0 ? (
              <div className="row g-4 justify-content-center">
                {staffList.map((person, idx) => (
                  <div className="col-md-6 col-lg-4" key={idx}>
                    <div className="alfadhil-card h-100 p-4 text-center">
                      <div
                        className="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
                        style={{
                          width: '64px',
                          height: '64px',
                          backgroundColor: 'var(--color-deep-green)',
                          color: 'var(--color-gold-yellow)',
                        }}
                      >
                        <UserCheck size={28} />
                      </div>
                      <h5 className="mb-1">{person.name}</h5>
                      <span
                        className="d-inline-block fw-semibold mb-2"
                        style={{ fontSize: 'var(--text-xs)', color: 'var(--color-emerald-green)' }}
                      >
                        {person.role}
                      </span>
                      {person.bio && <p className="small text-muted mb-0">{person.bio}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="alfadhil-card p-4 text-center mx-auto" style={{ maxWidth: '580px' }}>
                <p className="text-muted mb-0">
                  Data profil pengasuh dan tenaga pengajar resmi belum diperbarui oleh administrator.
                </p>
              </div>
            )}
          </div>
        </section>
      </DataStateWrapper>
    </>
  );
}
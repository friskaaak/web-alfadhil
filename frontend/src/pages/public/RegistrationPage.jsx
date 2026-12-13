import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  FileText,
  Phone,
  AlertCircle,
  Copy,
  Check,
  Send,
  Wallet,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import DataStateWrapper from '../../components/common/DataStateWrapper.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { publicService } from '../../services/publicService.js';
import { buildWhatsAppUrl } from '../../utils/formatters.js';

const REGISTRATION_STEPS = [
  {
    step: '01',
    title: 'Menghubungi Pihak Pondok',
    desc: 'Konsultasikan informasi penerimaan santri baru bersama panitia PSB melalui kontak resmi.',
  },
  {
    step: '02',
    title: 'Mengisi Formulir Pendaftaran',
    desc: 'Lengkapi biodata calon santri dan orang tua/wali secara akurat melalui formulir online di bawah.',
  },
  {
    step: '03',
    title: 'Melengkapi Persyaratan',
    desc: 'Siapkan seluruh dokumen administrasi sesuai daftar persyaratan yang ditetapkan pondok.',
  },
  {
    step: '04',
    title: 'Melakukan Proses Administrasi',
    desc: 'Selesaikan tahapan verifikasi berkas dan administrasi pendaftaran sesuai arahan panitia.',
  },
  {
    step: '05',
    title: 'Konfirmasi Pendaftaran',
    desc: 'Kirimkan kode bukti pendaftaran kepada panitia PSB untuk pencatatan resmi.',
  },
  {
    step: '06',
    title: 'Mendapatkan Informasi Penerimaan',
    desc: 'Panitia akan menginformasikan jadwal wawancara/seleksi dan hasil penerimaan santri.',
  },
];

const INITIAL_FORM = {
  full_name: '',
  birth_place: '',
  birth_date: '',
  gender: 'L',
  address: '',
  parent_name: '',
  whatsapp_number: '',
  previous_school: '',
  educational_program_id: '',
  notes: '',
};

export default function RegistrationPage() {
  const { profile } = useOutletContext() || {};

  const { data: regInfo, loading: loadingInfo, refetch: refetchInfo } = useFetch(
    () => publicService.getRegistrationInfo(),
    []
  );

  const { data: programs } = useFetch(
    () => publicService.getEducationalPrograms(),
    []
  );

  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedReceipt, setSubmittedReceipt] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const programList = Array.isArray(programs) ? programs : [];
  const requirements = Array.isArray(regInfo?.requirements) ? regInfo.requirements : [];
  const isRegistrationOpen = regInfo?.is_open !== false;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateFrontend = () => {
    const errors = {};
    if (!form.full_name.trim()) errors.full_name = 'Nama lengkap calon santri wajib diisi.';
    if (!form.birth_place.trim()) errors.birth_place = 'Tempat lahir wajib diisi.';
    if (!form.birth_date) errors.birth_date = 'Tanggal lahir wajib diisi.';
    if (!form.address.trim()) errors.address = 'Alamat lengkap wajib diisi.';
    if (!form.parent_name.trim()) errors.parent_name = 'Nama orang tua/wali wajib diisi.';
    if (!form.whatsapp_number.trim() || form.whatsapp_number.replace(/[^0-9]/g, '').length < 9) {
      errors.whatsapp_number = 'Nomor WhatsApp aktif wajib diisi minimal 9 digit.';
    }
    if (!form.previous_school.trim()) errors.previous_school = 'Asal sekolah wajib diisi.';
    if (programList.length > 0 && !form.educational_program_id) {
      errors.educational_program_id = 'Silakan pilih program pendidikan yang dituju.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateFrontend()) return;

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        educational_program_id: form.educational_program_id || null,
      };
      const res = await publicService.submitStudentRegistration(payload);
      const created = res.data?.data ?? res.data;
      setSubmittedReceipt(created);
      setForm(INITIAL_FORM);
    } catch (err) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        const mapped = {};
        Object.entries(err.response.data.errors).forEach(([key, msgs]) => {
          mapped[key] = Array.isArray(msgs) ? msgs[0] : msgs;
        });
        setFieldErrors(mapped);
        setSubmitError('Mohon periksa kembali isian formulir yang ditandai merah.');
      } else {
        setSubmitError(
          err.response?.data?.message ||
            'Gagal mengirimkan pendaftaran. Silakan coba beberapa saat lagi.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    if (!submittedReceipt?.registration_code) return;
    navigator.clipboard.writeText(submittedReceipt.registration_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const contactWa = profile?.whatsapp || '';

  return (
    <>
      <PageHeader
        title="Penerimaan Santri Baru"
        subtitle="Informasi jadwal, persyaratan, alur pendaftaran, serta formulir pendaftaran online Pondok Pesantren AL-FADHIL."
        breadcrumb="Cara Mendaftar"
      />

      {/* 6.1 INFORMASI PENDAFTARAN */}
      <section className="section-py">
        <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
          <DataStateWrapper loading={loadingInfo} onRetry={refetchInfo}>
            <div className="row g-4">
              <div className="col-lg-6">
                <div className="alfadhil-card h-100 p-4 p-md-5">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <span className="section-eyebrow mb-0">Informasi Resmi PSB</span>
                    <span
                      className="px-3 py-1 rounded-pill fw-semibold"
                      style={{
                        fontSize: 'var(--text-xs)',
                        backgroundColor: isRegistrationOpen ? '#DCFCE7' : '#FEE2E2',
                        color: isRegistrationOpen ? '#14532D' : '#991B1B',
                      }}
                    >
                      {isRegistrationOpen ? 'Pendaftaran Dibuka' : 'Pendaftaran Ditutup'}
                    </span>
                  </div>

                  <h3 className="mb-1">{regInfo?.title || 'Penerimaan Santri Baru AL-FADHIL'}</h3>
                  <p className="fw-semibold text-success mb-4">
                    Tahun Ajaran: {regInfo?.academic_year || 'Menunggu Pengumuman Resmi'}
                  </p>

                  <div className="mb-4">
                    <h6 className="d-flex align-items-center gap-2 mb-2">
                      <Calendar size={17} className="text-success" />
                      <span>Jadwal Pendaftaran</span>
                    </h6>
                    <p
                      className="mb-0"
                      style={{
                        fontSize: 'var(--text-sm)',
                        color: 'var(--color-text-muted)',
                        whiteSpace: 'pre-line',
                      }}
                    >
                      {regInfo?.schedule_info ||
                        'Informasi jadwal gelombang pendaftaran belum diperbarui oleh administrator.'}
                    </p>
                  </div>

                  <div>
                    <h6 className="d-flex align-items-center gap-2 mb-2">
                      <Wallet size={17} className="text-success" />
                      <span>Informasi Biaya</span>
                    </h6>
                    <p
                      className="mb-0"
                      style={{
                        fontSize: 'var(--text-sm)',
                        color: 'var(--color-text-muted)',
                        whiteSpace: 'pre-line',
                      }}
                    >
                      {regInfo?.fee_info ||
                        'Rincian biaya administrasi dan pendidikan akan diinformasikan oleh panitia pendaftaran.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="alfadhil-card h-100 p-4 p-md-5 d-flex flex-column justify-content-between">
                  <div>
                    <h4 className="d-flex align-items-center gap-2 mb-3">
                      <FileText size={20} className="text-success" />
                      <span>Persyaratan Pendaftaran</span>
                    </h4>

                    {requirements.length > 0 ? (
                      <ul className="list-unstyled d-flex flex-column gap-2 mb-4">
                        {requirements.map((req, index) => (
                          <li key={index} className="d-flex align-items-start gap-2">
                            <CheckCircle2
                              size={18}
                              className="flex-shrink-0 mt-1"
                              style={{ color: 'var(--color-emerald-green)' }}
                            />
                            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                              {req}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-muted small mb-4">
                        Daftar persyaratan dokumen belum diperbarui oleh administrator.
                      </p>
                    )}
                  </div>

                  <div
                    className="p-3 p-md-4 rounded-3"
                    style={{
                      backgroundColor: 'var(--color-light-green)',
                      border: '1px solid var(--color-border-green)',
                    }}
                  >
                    <h6 className="mb-1">Kontak Panitia Pendaftaran</h6>
                    <p className="small text-muted mb-3">
                      {regInfo?.contact_person || 'Hubungi panitia PSB untuk konsultasi pendaftaran.'}
                    </p>
                    {contactWa && (
                      <a
                        href={buildWhatsAppUrl(
                          contactWa,
                          'Assalamu’alaikum, saya ingin bertanya mengenai Penerimaan Santri Baru Pondok Pesantren AL-FADHIL.'
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-alfadhil-primary btn-sm"
                      >
                        <Phone size={15} />
                        <span>Hubungi Panitia via WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </DataStateWrapper>
        </div>
      </section>

      {/* 6.2 ALUR PENDAFTARAN VISUAL */}
      <section className="section-py bg-light-green">
        <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
          <SectionHeader
            align="center"
            eyebrow="Tahapan PSB"
            title="Alur Pendaftaran Santri Baru"
            subtitle="Ikuti enam langkah sistematis berikut untuk menyelesaikan proses pendaftaran calon santri."
          />

          <div className="row g-4">
            {REGISTRATION_STEPS.map((item) => (
              <div className="col-md-6 col-lg-4" key={item.step}>
                <div className="alfadhil-card h-100 p-4">
                  <div
                    className="d-inline-flex align-items-center justify-content-center font-heading fw-bold rounded-3 mb-3"
                    style={{
                      width: '46px',
                      height: '46px',
                      backgroundColor: 'var(--color-deep-green)',
                      color: 'var(--color-gold-yellow)',
                      fontSize: '1.1rem',
                    }}
                  >
                    {item.step}
                  </div>
                  <h5 className="mb-2">{item.title}</h5>
                  <p className="mb-0 small" style={{ color: 'var(--color-text-muted)' }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6.3 FORMULIR PENDAFTARAN */}
      <section className="section-py" id="formulir-pendaftaran">
        <div className="container" style={{ maxWidth: '880px' }}>
          <SectionHeader
            align="center"
            eyebrow="Pendaftaran Online"
            title="Formulir Pendaftaran Calon Santri"
            subtitle="Isi data diri dengan lengkap dan benar. Data pendaftaran akan tersimpan langsung pada sistem administrasi pondok."
          />

          {submittedReceipt ? (
            <div
              className="alfadhil-card p-4 p-md-5"
              style={{
                backgroundColor: 'var(--color-light-green)',
                border: '2px solid var(--color-primary-green)',
              }}
            >
              <div className="text-center mb-4">
                <CheckCircle2 size={48} className="text-success mb-2" />
                <h3 className="mb-2">Pendaftaran Berhasil Dikirim</h3>
                <p className="text-muted mb-0">
                  Data calon santri atas nama <strong>{submittedReceipt.full_name}</strong> telah
                  tercatat di database Pondok Pesantren AL-FADHIL.
                </p>
              </div>

              <div className="bg-white rounded-3 p-4 border mb-4 text-center">
                <span className="text-uppercase small text-muted d-block mb-1">
                  Kode Bukti Pendaftaran Anda
                </span>
                <div className="d-inline-flex align-items-center gap-2">
                  <span
                    className="font-heading fw-bold"
                    style={{
                      fontSize: '1.65rem',
                      color: 'var(--color-deep-green)',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {submittedReceipt.registration_code}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="btn btn-sm btn-outline-success"
                    title="Salin Kode Pendaftaran"
                  >
                    {copiedCode ? <Check size={15} /> : <Copy size={15} />}
                  </button>
                </div>
                <p className="small text-muted mt-2 mb-0">
                  Simpan kode pendaftaran ini untuk proses verifikasi administrasi bersama panitia.
                </p>
              </div>

              <div className="d-flex flex-wrap justify-content-center gap-3">
                {contactWa && (
                  <a
                    href={buildWhatsAppUrl(
                      contactWa,
                      `Assalamu’alaikum Panitia PSB AL-FADHIL, saya telah mendaftar online dengan Kode Pendaftaran: ${submittedReceipt.registration_code} atas nama ${submittedReceipt.full_name}.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-alfadhil-primary"
                  >
                    <Phone size={16} />
                    <span>Konfirmasi ke WhatsApp Panitia</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSubmittedReceipt(null)}
                  className="btn-alfadhil-outline"
                >
                  Daftarkan Calon Santri Lain
                </button>
              </div>
            </div>
          ) : (
            <div className="alfadhil-card p-4 p-md-5">
              {!isRegistrationOpen && (
                <div className="alert alert-warning d-flex align-items-center gap-2 mb-4">
                  <AlertCircle size={18} />
                  <span>
                    Penerimaan santri baru saat ini sedang ditutup oleh administrator.
                  </span>
                </div>
              )}

              {submitError && (
                <div className="alert alert-danger d-flex align-items-center gap-2 mb-4">
                  <AlertCircle size={18} />
                  <span>{submitError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <h5 className="mb-3 pb-2 border-bottom">A. Biodata Calon Santri</h5>
                <div className="row g-3 mb-4">
                  <div className="col-md-12">
                    <label htmlFor="full_name" className="form-label">
                      Nama Lengkap Calon Santri <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      id="full_name"
                      name="full_name"
                      value={form.full_name}
                      onChange={handleChange}
                      className={`form-control ${fieldErrors.full_name ? 'is-invalid' : ''}`}
                      placeholder="Masukkan nama lengkap sesuai akta/ijazah"
                      disabled={!isRegistrationOpen || submitting}
                    />
                    {fieldErrors.full_name && (
                      <div className="invalid-feedback">{fieldErrors.full_name}</div>
                    )}
                  </div>

                  <div className="col-md-5">
                    <label htmlFor="birth_place" className="form-label">
                      Tempat Lahir <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      id="birth_place"
                      name="birth_place"
                      value={form.birth_place}
                      onChange={handleChange}
                      className={`form-control ${fieldErrors.birth_place ? 'is-invalid' : ''}`}
                      placeholder="Contoh: Tegal"
                      disabled={!isRegistrationOpen || submitting}
                    />
                    {fieldErrors.birth_place && (
                      <div className="invalid-feedback">{fieldErrors.birth_place}</div>
                    )}
                  </div>

                  <div className="col-md-4">
                    <label htmlFor="birth_date" className="form-label">
                      Tanggal Lahir <span className="text-danger">*</span>
                    </label>
                    <input
                      type="date"
                      id="birth_date"
                      name="birth_date"
                      value={form.birth_date}
                      onChange={handleChange}
                      className={`form-control ${fieldErrors.birth_date ? 'is-invalid' : ''}`}
                      disabled={!isRegistrationOpen || submitting}
                    />
                    {fieldErrors.birth_date && (
                      <div className="invalid-feedback">{fieldErrors.birth_date}</div>
                    )}
                  </div>

                  <div className="col-md-3">
                    <label htmlFor="gender" className="form-label">
                      Jenis Kelamin <span className="text-danger">*</span>
                    </label>
                    <select
                      id="gender"
                      name="gender"
                      value={form.gender}
                      onChange={handleChange}
                      className="form-select"
                      disabled={!isRegistrationOpen || submitting}
                    >
                      <option value="L">Laki-laki</option>
                      <option value="P">Perempuan</option>
                    </select>
                  </div>

                  <div className="col-md-12">
                    <label htmlFor="previous_school" className="form-label">
                      Asal Sekolah <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      id="previous_school"
                      name="previous_school"
                      value={form.previous_school}
                      onChange={handleChange}
                      className={`form-control ${fieldErrors.previous_school ? 'is-invalid' : ''}`}
                      placeholder="Nama SD / MI / SMP / MTs sebelumnya"
                      disabled={!isRegistrationOpen || submitting}
                    />
                    {fieldErrors.previous_school && (
                      <div className="invalid-feedback">{fieldErrors.previous_school}</div>
                    )}
                  </div>

                  <div className="col-md-12">
                    <label htmlFor="address" className="form-label">
                      Alamat Lengkap <span className="text-danger">*</span>
                    </label>
                    <textarea
                      id="address"
                      name="address"
                      rows="3"
                      value={form.address}
                      onChange={handleChange}
                      className={`form-control ${fieldErrors.address ? 'is-invalid' : ''}`}
                      placeholder="Jalan, RT/RW, Desa/Kelurahan, Kecamatan, Kabupaten/Kota"
                      disabled={!isRegistrationOpen || submitting}
                    />
                    {fieldErrors.address && (
                      <div className="invalid-feedback">{fieldErrors.address}</div>
                    )}
                  </div>
                </div>

                <h5 className="mb-3 pb-2 border-bottom">B. Data Orang Tua / Wali</h5>
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label htmlFor="parent_name" className="form-label">
                      Nama Orang Tua / Wali <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      id="parent_name"
                      name="parent_name"
                      value={form.parent_name}
                      onChange={handleChange}
                      className={`form-control ${fieldErrors.parent_name ? 'is-invalid' : ''}`}
                      placeholder="Nama lengkap ayah/ibu/wali"
                      disabled={!isRegistrationOpen || submitting}
                    />
                    {fieldErrors.parent_name && (
                      <div className="invalid-feedback">{fieldErrors.parent_name}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="whatsapp_number" className="form-label">
                      Nomor WhatsApp Aktif <span className="text-danger">*</span>
                    </label>
                    <input
                      type="tel"
                      id="whatsapp_number"
                      name="whatsapp_number"
                      value={form.whatsapp_number}
                      onChange={handleChange}
                      className={`form-control ${fieldErrors.whatsapp_number ? 'is-invalid' : ''}`}
                      placeholder="Contoh: 081234567890"
                      disabled={!isRegistrationOpen || submitting}
                    />
                    {fieldErrors.whatsapp_number && (
                      <div className="invalid-feedback">{fieldErrors.whatsapp_number}</div>
                    )}
                  </div>
                </div>

                <h5 className="mb-3 pb-2 border-bottom">C. Pilihan Program & Catatan</h5>
                <div className="row g-3 mb-4">
                  <div className="col-md-12">
                    <label htmlFor="educational_program_id" className="form-label">
                      Pilihan Program Pendidikan{' '}
                      {programList.length > 0 && <span className="text-danger">*</span>}
                    </label>
                    <select
                      id="educational_program_id"
                      name="educational_program_id"
                      value={form.educational_program_id}
                      onChange={handleChange}
                      className={`form-select ${fieldErrors.educational_program_id ? 'is-invalid' : ''}`}
                      disabled={!isRegistrationOpen || submitting}
                    >
                      <option value="">-- Pilih Program Pendidikan --</option>
                      {programList.map((prog) => (
                        <option key={prog.id} value={prog.id}>
                          {prog.name} {prog.level ? `(${prog.level})` : ''}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.educational_program_id && (
                      <div className="invalid-feedback">{fieldErrors.educational_program_id}</div>
                    )}
                  </div>

                  <div className="col-md-12">
                    <label htmlFor="notes" className="form-label">
                      Catatan Tambahan (Opsional)
                    </label>
                    <textarea
                      id="notes"
                      name="notes"
                      rows="3"
                      value={form.notes}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Informasi tambahan mengenai hafalan, riwayat kesehatan, atau pertanyaan khusus"
                      disabled={!isRegistrationOpen || submitting}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-alfadhil-primary w-100 py-3"
                  disabled={!isRegistrationOpen || submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" />
                      <span>Mengirim Formulir Pendaftaran...</span>
                    </>
                  ) : (
                    <>
                      <Send size={17} />
                      <span>Kirim Pendaftaran Santri</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
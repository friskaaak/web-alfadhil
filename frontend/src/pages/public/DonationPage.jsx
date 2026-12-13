import React, { useState, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  HeartHandshake,
  Copy,
  Check,
  Phone,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  Landmark,
  X,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import DataStateWrapper from '../../components/common/DataStateWrapper.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { publicService } from '../../services/publicService.js';
import { getStorageUrl, formatCurrency, buildWhatsAppUrl } from '../../utils/formatters.js';

const CATEGORY_LABELS = {
  all: 'Semua Program',
  pendidikan: 'Donasi Pendidikan Santri',
  pembangunan: 'Pembangunan & Renovasi',
  fasilitas: 'Pengadaan Fasilitas',
  sosial: 'Kegiatan Sosial & Keagamaan',
};

const PRESET_AMOUNTS = [25000, 50000, 100000, 250000];

const INITIAL_DONATION_FORM = {
  donation_program_id: '',
  donor_name: '',
  whatsapp_number: '',
  email: '',
  amount: '100000',
  message: '',
};

export default function DonationPage() {
  const { profile } = useOutletContext() || {};
  const formSectionRef = useRef(null);
  const fileInputRef = useRef(null);

  const {
    data: programs,
    loading: loadingPrograms,
    error: programError,
    refetch: refetchPrograms,
  } = useFetch(() => publicService.getDonationPrograms(), []);

  const [activeCategory, setActiveCategory] = useState('all');
  const [copiedRek, setCopiedRek] = useState(false);

  const [form, setForm] = useState(INITIAL_DONATION_FORM);
  const [customAmountMode, setCustomAmountMode] = useState(false);
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedConfirmation, setSubmittedConfirmation] = useState(null);

  const programList = Array.isArray(programs) ? programs : [];
  const filteredPrograms =
    activeCategory === 'all'
      ? programList
      : programList.filter((item) => item.category === activeCategory);

  const handleCopyAccount = () => {
    const accNumber = profile?.bank_account_number;
    if (!accNumber) return;
    navigator.clipboard.writeText(accNumber);
    setCopiedRek(true);
    setTimeout(() => setCopiedRek(false), 2500);
  };

  const handleSelectProgramForForm = (programId) => {
    setForm((prev) => ({ ...prev, donation_program_id: String(programId) }));
    setSubmittedConfirmation(null);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePresetClick = (nominal) => {
    setCustomAmountMode(false);
    setForm((prev) => ({ ...prev, amount: String(nominal) }));
    if (fieldErrors.amount) {
      setFieldErrors((prev) => ({ ...prev, amount: '' }));
    }
  };

  const handleCustomAmountClick = () => {
    setCustomAmountMode(true);
    setForm((prev) => ({ ...prev, amount: '' }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setFieldErrors((prev) => ({
        ...prev,
        transfer_proof: 'Ukuran file bukti transfer maksimal 2 MB.',
      }));
      return;
    }

    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
    if (fieldErrors.transfer_proof) {
      setFieldErrors((prev) => ({ ...prev, transfer_proof: '' }));
    }
  };

  const clearProofFile = () => {
    setProofFile(null);
    setProofPreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateFrontend = () => {
    const errors = {};
    if (!form.donation_program_id) {
      errors.donation_program_id = 'Silakan pilih program donasi tujuan.';
    }
    if (!form.donor_name.trim()) {
      errors.donor_name = 'Nama donatur wajib diisi (dapat diisi Hamba Allah).';
    }
    if (!form.whatsapp_number.trim() || form.whatsapp_number.replace(/[^0-9]/g, '').length < 9) {
      errors.whatsapp_number = 'Nomor WhatsApp aktif wajib diisi minimal 9 digit.';
    }
    const numericAmount = Number(form.amount);
    if (!numericAmount || numericAmount < 1000) {
      errors.amount = 'Nominal donasi minimal Rp1.000.';
    }
    if (!proofFile) {
      errors.transfer_proof = 'Bukti transfer wajib diunggah untuk keperluan verifikasi.';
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
      const formData = new FormData();
      formData.append('donation_program_id', form.donation_program_id);
      formData.append('donor_name', form.donor_name.trim());
      formData.append('whatsapp_number', form.whatsapp_number.trim());
      if (form.email.trim()) formData.append('email', form.email.trim());
      formData.append('amount', String(Number(form.amount)));
      if (form.message.trim()) formData.append('message', form.message.trim());
      formData.append('transfer_proof', proofFile);

      const res = await publicService.submitDonationConfirmation(formData);
      const created = res.data?.data ?? res.data;
      setSubmittedConfirmation(created);
      setForm(INITIAL_DONATION_FORM);
      setCustomAmountMode(false);
      clearProofFile();
    } catch (err) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        const mapped = {};
        Object.entries(err.response.data.errors).forEach(([key, msgs]) => {
          mapped[key] = Array.isArray(msgs) ? msgs[0] : msgs;
        });
        setFieldErrors(mapped);
        setSubmitError('Mohon periksa kembali isian konfirmasi donasi yang ditandai merah.');
      } else {
        setSubmitError(
          err.response?.data?.message ||
            'Gagal mengirimkan konfirmasi donasi. Silakan coba beberapa saat lagi.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const contactWa = profile?.whatsapp || '';

  return (
    <>
      <PageHeader
        title="Jadilah Bagian dari Kebaikan."
        subtitle="Setiap dukungan yang diberikan menjadi bagian dari ikhtiar bersama dalam mendukung pendidikan, fasilitas, dan kegiatan Pondok Pesantren AL-FADHIL."
        breadcrumb="Donasi"
      />

      {/* 7.1 PROGRAM DONASI */}
      <section className="section-py">
        <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
          <SectionHeader
            eyebrow="Program Penyaluran"
            title="Program Donasi Pondok Pesantren"
            subtitle="Pilih bidang kebaikan yang ingin Anda dukung. Total dana terhimpun hanya menampilkan donasi yang telah diverifikasi oleh bendahara/administrator pondok."
          />

          {/* Filter Kategori Program */}
          <div className="d-flex flex-wrap gap-2 mb-4 pb-2">
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
              const isActive = activeCategory === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveCategory(key)}
                  className="btn btn-sm px-3 py-2 rounded-pill fw-semibold"
                  style={{
                    backgroundColor: isActive ? 'var(--color-deep-green)' : 'var(--color-soft-gray)',
                    color: isActive ? '#FFFFFF' : 'var(--color-charcoal-black)',
                    border: isActive
                      ? '1px solid var(--color-deep-green)'
                      : '1px solid var(--color-border-light)',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <DataStateWrapper
            loading={loadingPrograms}
            error={programError}
            isEmpty={filteredPrograms.length === 0}
            emptyMessage="Belum ada program donasi aktif pada kategori ini. Administrator dapat menambahkannya melalui Dashboard Admin."
            onRetry={refetchPrograms}
          >
            <div className="row g-4">
              {filteredPrograms.map((prog) => {
                const hasTarget = prog.target_amount && Number(prog.target_amount) > 0;
                const verifiedAmount = Number(prog.verified_amount || 0);
                const progressPct = hasTarget
                  ? Math.min(Math.round((verifiedAmount / Number(prog.target_amount)) * 100), 100)
                  : 0;

                return (
                  <div className="col-md-6 col-lg-4" key={prog.id}>
                    <article className="alfadhil-card alfadhil-card-hover h-100 d-flex flex-column overflow-hidden">
                      <div style={{ aspectRatio: '16 / 10', overflow: 'hidden' }}>
                        <img
                          src={getStorageUrl(prog.cover_image, prog.title)}
                          alt={prog.title}
                          loading="lazy"
                          className="w-100 h-100"
                          style={{ objectFit: 'cover' }}
                        />
                      </div>

                      <div className="p-4 d-flex flex-column flex-grow-1">
                        <span
                          className="d-inline-block align-self-start px-2 py-1 rounded-2 fw-semibold mb-2"
                          style={{
                            fontSize: '0.7rem',
                            backgroundColor: 'var(--color-light-green)',
                            color: 'var(--color-deep-green)',
                          }}
                        >
                          {CATEGORY_LABELS[prog.category] || prog.category}
                        </span>

                        <h5 className="mb-2">{prog.title}</h5>
                        <p
                          className="small mb-4 flex-grow-1"
                          style={{ color: 'var(--color-text-muted)' }}
                        >
                          {prog.description}
                        </p>

                        <div
                          className="p-3 rounded-3 mb-3"
                          style={{
                            backgroundColor: 'var(--color-light-green)',
                            border: '1px solid var(--color-border-green)',
                          }}
                        >
                          <div className="d-flex justify-content-between align-items-baseline mb-1">
                            <span className="small text-muted">Donasi Terverifikasi</span>
                            <strong className="text-success">
                              {formatCurrency(verifiedAmount)}
                            </strong>
                          </div>

                          {hasTarget && (
                            <>
                              <div
                                className="progress my-2"
                                style={{ height: '7px', backgroundColor: 'rgba(20, 83, 45, 0.14)' }}
                              >
                                <div
                                  className="progress-bar"
                                  role="progressbar"
                                  style={{
                                    width: `${progressPct}%`,
                                    backgroundColor: 'var(--color-emerald-green)',
                                  }}
                                  aria-valuenow={progressPct}
                                  aria-valuemin="0"
                                  aria-valuemax="100"
                                />
                              </div>
                              <div className="d-flex justify-content-between small text-muted">
                                <span>Target: {formatCurrency(prog.target_amount)}</span>
                                <span>{progressPct}%</span>
                              </div>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSelectProgramForForm(prog.id)}
                          className="btn-alfadhil-primary w-100"
                        >
                          <HeartHandshake size={16} />
                          <span>Salurkan Donasi</span>
                        </button>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          </DataStateWrapper>
        </div>
      </section>

      {/* 7.2 FORM DONASI, 7.3 REKENING RESMI, & 7.4 KONFIRMASI DONASI */}
      <section className="section-py bg-light-green" ref={formSectionRef} id="konfirmasi-donasi">
        <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
          <div className="row g-4 g-lg-5 align-items-start">
            {/* Kolom Kiri: Informasi Rekening Resmi Pondok */}
            <div className="col-lg-5">
              <div
                className="bg-deep-green bg-islamic-lattice-light rounded-4 p-4 p-md-5 text-white"
                style={{ borderBottom: '4px solid var(--color-gold-yellow)' }}
              >
                <div className="d-inline-flex align-items-center gap-2 text-warning small fw-semibold text-uppercase mb-2">
                  <Landmark size={16} />
                  <span>Rekening Resmi Penyaluran</span>
                </div>
                <h3 className="text-white mb-3">Informasi Rekening Pondok</h3>
                <p className="small mb-4" style={{ color: 'rgba(255,255,255,0.82)' }}>
                  Pastikan transfer dilakukan hanya ke rekening resmi Pondok Pesantren AL-FADHIL
                  berikut, kemudian unggah bukti transfer pada formulir konfirmasi.
                </p>

                <div
                  className="p-4 rounded-3 mb-4"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.16)',
                  }}
                >
                  <div className="mb-3">
                    <span className="d-block small text-white-50">Nama Bank</span>
                    <strong className="fs-5">
                      {profile?.bank_name || '[Rekening Resmi Belum Diatur]'}
                    </strong>
                  </div>

                  <div className="mb-3">
                    <span className="d-block small text-white-50">Nomor Rekening</span>
                    <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap mt-1">
                      <span
                        className="font-heading fw-bold text-warning"
                        style={{ fontSize: '1.45rem', letterSpacing: '0.05em' }}
                      >
                        {profile?.bank_account_number || '[Silakan Isi di Dashboard Admin]'}
                      </span>
                      {profile?.bank_account_number && (
                        <button
                          type="button"
                          onClick={handleCopyAccount}
                          className="btn btn-sm btn-warning fw-semibold d-inline-flex align-items-center gap-1"
                        >
                          {copiedRek ? <Check size={14} /> : <Copy size={14} />}
                          <span>{copiedRek ? 'Tersalin' : 'Salin Rekening'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="d-block small text-white-50">Atas Nama Pemilik Rekening</span>
                    <strong>{profile?.bank_account_holder || 'Pondok Pesantren AL-FADHIL'}</strong>
                  </div>
                </div>

                {profile?.qris_image && (
                  <div className="bg-white rounded-3 p-3 text-center text-dark mb-4">
                    <span className="d-block small fw-semibold text-muted mb-2">
                      QRIS Resmi Pondok Pesantren AL-FADHIL
                    </span>
                    <img
                      src={getStorageUrl(profile.qris_image, 'QRIS AL-FADHIL')}
                      alt="Kode QRIS Resmi Pondok Pesantren AL-FADHIL"
                      className="img-fluid rounded-2"
                      style={{ maxHeight: '240px' }}
                    />
                  </div>
                )}

                {contactWa && (
                  <a
                    href={buildWhatsAppUrl(
                      contactWa,
                      'Assalamu’alaikum Pengurus AL-FADHIL, saya ingin melakukan konfirmasi donasi.'
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-alfadhil-gold w-100"
                  >
                    <Phone size={16} />
                    <span>Konfirmasi Donasi via WhatsApp</span>
                  </a>
                )}
              </div>
            </div>

            {/* Kolom Kanan: Formulir Konfirmasi Donasi & Upload Bukti Transfer */}
            <div className="col-lg-7">
              {submittedConfirmation ? (
                <div
                  className="alfadhil-card p-4 p-md-5"
                  style={{ border: '2px solid var(--color-primary-green)' }}
                >
                  <div className="text-center mb-4">
                    <CheckCircle2 size={48} className="text-success mb-2" />
                    <h3 className="mb-2">Konfirmasi Donasi Diterima</h3>
                    <p className="text-muted mb-0">
                      Jazakumullahu khairan katsiran kepada{' '}
                      <strong>{submittedConfirmation.donor_name}</strong>. Bukti transfer Anda telah
                      tersimpan di sistem kami.
                    </p>
                  </div>

                  <div className="bg-light-green rounded-3 p-4 mb-4">
                    <div className="d-flex justify-content-between py-2 border-bottom">
                      <span className="small text-muted">Program Donasi</span>
                      <strong className="small text-end">
                        {submittedConfirmation.program?.title || '-'}
                      </strong>
                    </div>
                    <div className="d-flex justify-content-between py-2 border-bottom">
                      <span className="small text-muted">Nominal Transfer</span>
                      <strong className="small text-success">
                        {formatCurrency(submittedConfirmation.amount)}
                      </strong>
                    </div>
                    <div className="d-flex justify-content-between align-items-center pt-2">
                      <span className="small text-muted">Status Verifikasi</span>
                      <span
                        className="d-inline-flex align-items-center gap-1 px-3 py-1 rounded-pill fw-semibold"
                        style={{
                          backgroundColor: '#FEF9C3',
                          color: '#854D0E',
                          fontSize: 'var(--text-xs)',
                        }}
                      >
                        <Clock size={13} />
                        <span>Menunggu Verifikasi</span>
                      </span>
                    </div>
                  </div>

                  <p className="small text-muted mb-4">
                    Dana akan otomatis ditambahkan ke laporan capaian program setelah bukti
                    transfer diverifikasi oleh administrator pondok.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSubmittedConfirmation(null)}
                    className="btn-alfadhil-primary w-100"
                  >
                    Kirim Konfirmasi Donasi Lainnya
                  </button>
                </div>
              ) : (
                <div className="alfadhil-card p-4 p-md-5">
                  <h3 className="mb-2">Formulir Konfirmasi Donasi</h3>
                  <p className="small text-muted mb-4">
                    Lengkapi data berikut setelah Anda melakukan transfer ke rekening resmi pondok.
                  </p>

                  {submitError && (
                    <div className="alert alert-danger d-flex align-items-center gap-2 mb-4">
                      <AlertCircle size={18} />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} noValidate>
                    {/* Pilihan Program */}
                    <div className="mb-3">
                      <label htmlFor="donation_program_id" className="form-label">
                        Pilihan Program Donasi <span className="text-danger">*</span>
                      </label>
                      <select
                        id="donation_program_id"
                        name="donation_program_id"
                        value={form.donation_program_id}
                        onChange={handleChange}
                        className={`form-select ${fieldErrors.donation_program_id ? 'is-invalid' : ''}`}
                        disabled={submitting || programList.length === 0}
                      >
                        <option value="">
                          {programList.length === 0
                            ? '-- Belum Ada Program Donasi Aktif --'
                            : '-- Pilih Program Donasi --'}
                        </option>
                        {programList.map((prog) => (
                          <option key={prog.id} value={prog.id}>
                            {prog.title}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.donation_program_id && (
                        <div className="invalid-feedback">{fieldErrors.donation_program_id}</div>
                      )}
                    </div>

                    {/* Pilihan Nominal */}
                    <div className="mb-3">
                      <label className="form-label">
                        Nominal Donasi <span className="text-danger">*</span>
                      </label>
                      <div className="row g-2 mb-2">
                        {PRESET_AMOUNTS.map((nominal) => {
                          const selected = !customAmountMode && Number(form.amount) === nominal;
                          return (
                            <div className="col-6 col-sm-3" key={nominal}>
                              <button
                                type="button"
                                onClick={() => handlePresetClick(nominal)}
                                className="btn w-100 py-2 fw-semibold"
                                style={{
                                  fontSize: 'var(--text-sm)',
                                  backgroundColor: selected ? 'var(--color-primary-green)' : '#FFFFFF',
                                  color: selected ? '#FFFFFF' : 'var(--color-charcoal-black)',
                                  border: selected
                                    ? '1.5px solid var(--color-primary-green)'
                                    : '1.5px solid var(--color-border-light)',
                                }}
                              >
                                {formatCurrency(nominal)}
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      <div className="d-flex align-items-center gap-2 mb-2">
                        <button
                          type="button"
                          onClick={handleCustomAmountClick}
                          className="btn btn-sm"
                          style={{
                            backgroundColor: customAmountMode
                              ? 'var(--color-deep-green)'
                              : 'var(--color-soft-gray)',
                            color: customAmountMode ? '#FFFFFF' : 'var(--color-charcoal-black)',
                            fontSize: 'var(--text-xs)',
                            fontWeight: 600,
                          }}
                        >
                          Nominal Lainnya
                        </button>
                        <span className="small text-muted">
                          {customAmountMode
                            ? 'Masukkan nominal sesuai transfer Anda:'
                            : 'Atau sesuaikan angka pada kolom di bawah'}
                        </span>
                      </div>

                      <div className="input-group">
                        <span className="input-group-text fw-semibold">Rp</span>
                        <input
                          type="number"
                          name="amount"
                          min="1000"
                          value={form.amount}
                          onChange={handleChange}
                          className={`form-control ${fieldErrors.amount ? 'is-invalid' : ''}`}
                          placeholder="Masukkan nominal donasi"
                          disabled={submitting}
                        />
                        {fieldErrors.amount && (
                          <div className="invalid-feedback">{fieldErrors.amount}</div>
                        )}
                      </div>
                    </div>

                    {/* Nama Donatur */}
                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <label htmlFor="donor_name" className="form-label">
                          Nama Donatur <span className="text-danger">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setForm((prev) => ({ ...prev, donor_name: 'Hamba Allah' }));
                            setFieldErrors((prev) => ({ ...prev, donor_name: '' }));
                          }}
                          className="btn btn-link btn-sm p-0 text-success text-decoration-none"
                        >
                          Isi sebagai “Hamba Allah”
                        </button>
                      </div>
                      <input
                        type="text"
                        id="donor_name"
                        name="donor_name"
                        value={form.donor_name}
                        onChange={handleChange}
                        className={`form-control ${fieldErrors.donor_name ? 'is-invalid' : ''}`}
                        placeholder="Nama lengkap donatur atau Hamba Allah"
                        disabled={submitting}
                      />
                      {fieldErrors.donor_name && (
                        <div className="invalid-feedback">{fieldErrors.donor_name}</div>
                      )}
                    </div>

                    {/* WhatsApp & Email */}
                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label htmlFor="donor_whatsapp" className="form-label">
                          Nomor WhatsApp <span className="text-danger">*</span>
                        </label>
                        <input
                          type="tel"
                          id="donor_whatsapp"
                          name="whatsapp_number"
                          value={form.whatsapp_number}
                          onChange={handleChange}
                          className={`form-control ${fieldErrors.whatsapp_number ? 'is-invalid' : ''}`}
                          placeholder="Contoh: 081234567890"
                          disabled={submitting}
                        />
                        {fieldErrors.whatsapp_number && (
                          <div className="invalid-feedback">{fieldErrors.whatsapp_number}</div>
                        )}
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="donor_email" className="form-label">
                          Email (Opsional)
                        </label>
                        <input
                          type="email"
                          id="donor_email"
                          name="email"
                          value={form.email}
                          onChange={handleChange}
                          className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                          placeholder="nama@email.com"
                          disabled={submitting}
                        />
                        {fieldErrors.email && (
                          <div className="invalid-feedback">{fieldErrors.email}</div>
                        )}
                      </div>
                    </div>

                    {/* Upload Bukti Transfer */}
                    <div className="mb-3">
                      <label htmlFor="transfer_proof" className="form-label">
                        Unggah Bukti Transfer <span className="text-danger">*</span>
                      </label>
                      <input
                        ref={fileInputRef}
                        type="file"
                        id="transfer_proof"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className={`form-control ${fieldErrors.transfer_proof ? 'is-invalid' : ''}`}
                        disabled={submitting}
                      />
                      <div className="form-text">
                        Format JPG, PNG, atau WEBP dengan ukuran maksimal 2 MB.
                      </div>
                      {fieldErrors.transfer_proof && (
                        <div className="invalid-feedback d-block">{fieldErrors.transfer_proof}</div>
                      )}

                      {proofPreview && (
                        <div className="mt-3 position-relative d-inline-block">
                          <img
                            src={proofPreview}
                            alt="Pratinjau Bukti Transfer"
                            className="rounded-3 border"
                            style={{ maxHeight: '180px', objectFit: 'contain' }}
                          />
                          <button
                            type="button"
                            onClick={clearProofFile}
                            className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1 rounded-circle p-1"
                            aria-label="Hapus pratinjau bukti transfer"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Pesan atau Doa */}
                    <div className="mb-4">
                      <label htmlFor="donor_message" className="form-label">
                        Pesan atau Doa (Opsional)
                      </label>
                      <textarea
                        id="donor_message"
                        name="message"
                        rows="3"
                        value={form.message}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="Tuliskan pesan atau doa untuk santri dan pondok pesantren"
                        disabled={submitting}
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn-alfadhil-primary w-100 py-3"
                      disabled={submitting || programList.length === 0}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm" role="status" />
                          <span>Mengunggah Bukti & Mengirim Konfirmasi...</span>
                        </>
                      ) : (
                        <>
                          <Upload size={17} />
                          <span>Kirim Konfirmasi Donasi</span>
                        </>
                      )}
                    </button>

                    <p className="small text-muted text-center mt-3 mb-0">
                      Status konfirmasi donasi akan tercatat sebagai{' '}
                      <strong>Menunggu Verifikasi</strong> hingga bukti transfer diperiksa oleh
                      administrator pondok.
                    </p>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
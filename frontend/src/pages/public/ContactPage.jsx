import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import { publicService } from '../../services/publicService.js';
import { buildWhatsAppUrl } from '../../utils/formatters.js';

function InstagramIcon({ size = 15 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ size = 15 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

const INITIAL_CONTACT_FORM = {
  name: '',
  whatsapp_number: '',
  subject: '',
  message: '',
};

function cleanWhatsAppNumber(rawValue) {
  return String(rawValue || '').replace(/[\s\-()]+/g, '');
}

function extractGoogleMapsSrc(rawValue) {
  if (!rawValue) return '';
  const trimmed = String(rawValue).trim();
  const match = trimmed.match(/src=["']([^"']+)["']/i);
  const url = match ? match[1] : trimmed;
  if (url.startsWith('https://')) {
    return url;
  }
  return '';
}

export default function ContactPage() {
  const { profile } = useOutletContext() || {};

  const [form, setForm] = useState(INITIAL_CONTACT_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const mapEmbedSrc = extractGoogleMapsSrc(profile?.google_maps_embed);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateFrontend = () => {
    const errors = {};
    const cleanedWa = cleanWhatsAppNumber(form.whatsapp_number);

    if (!form.name.trim()) errors.name = 'Nama pengirim wajib diisi.';
    if (!cleanedWa || !/^(\+62|62|0)8[0-9]{7,13}$/.test(cleanedWa)) {
      errors.whatsapp_number =
        'Nomor WhatsApp aktif yang valid wajib diisi (contoh: 081234567890).';
    }
    if (!form.subject.trim()) errors.subject = 'Subjek pesan wajib diisi.';
    if (!form.message.trim() || form.message.trim().length < 5) {
      errors.message = 'Isi pesan minimal 5 karakter.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess(false);

    if (!validateFrontend()) return;

    setSubmitting(true);
    try {
      await publicService.submitContactMessage({
        ...form,
        whatsapp_number: cleanWhatsAppNumber(form.whatsapp_number),
      });
      setSubmitSuccess(true);
      setForm(INITIAL_CONTACT_FORM);
    } catch (err) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        const mapped = {};
        Object.entries(err.response.data.errors).forEach(([key, msgs]) => {
          mapped[key] = Array.isArray(msgs) ? msgs[0] : msgs;
        });
        setFieldErrors(mapped);
        setSubmitError('Mohon periksa kembali isian formulir pesan.');
      } else {
        setSubmitError(
          err.response?.data?.message ||
            'Gagal mengirimkan pesan. Silakan coba beberapa saat lagi.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Hubungi Kami"
        subtitle="Sampaikan pertanyaan seputar pendidikan, penerimaan santri baru, kunjungan silaturahmi, maupun informasi kelembagaan Pondok Pesantren AL-FADHIL."
        breadcrumb="Kontak"
      />

      <section className="section-py">
        <div className="container" style={{ maxWidth: 'var(--container-max)' }}>
          <div className="row g-5">
            <div className="col-lg-5">
              <SectionHeader
                eyebrow="Informasi Kontak"
                title="Alamat & Kanal Resmi"
                className="mb-4"
              />

              <div className="d-flex flex-column gap-3 mb-4">
                <div className="alfadhil-card p-3 p-md-4 d-flex align-items-start gap-3">
                  <div
                    className="p-2 rounded-3 flex-shrink-0"
                    style={{
                      backgroundColor: 'var(--color-light-green)',
                      color: 'var(--color-deep-green)',
                    }}
                  >
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h6 className="mb-1">Alamat Pondok Pesantren</h6>
                    <p className="small text-muted mb-0">
                      {profile?.address ||
                        '[Placeholder Alamat Resmi Pondok Pesantren AL-FADHIL — Perbarui di Dashboard Admin]'}
                    </p>
                  </div>
                </div>

                <div className="alfadhil-card p-3 p-md-4 d-flex align-items-start gap-3">
                  <div
                    className="p-2 rounded-3 flex-shrink-0"
                    style={{
                      backgroundColor: 'var(--color-light-green)',
                      color: 'var(--color-deep-green)',
                    }}
                  >
                    <Phone size={20} />
                  </div>
                  <div>
                    <h6 className="mb-1">Nomor WhatsApp</h6>
                    {profile?.whatsapp ? (
                      <a
                        href={buildWhatsAppUrl(
                          profile.whatsapp,
                          'Assalamu’alaikum Pondok Pesantren AL-FADHIL, saya ingin bertanya.'
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="small text-success fw-semibold text-decoration-none"
                      >
                        {profile.whatsapp}
                      </a>
                    ) : (
                      <p className="small text-muted mb-0">
                        Nomor WhatsApp resmi belum diperbarui administrator.
                      </p>
                    )}
                  </div>
                </div>

                <div className="alfadhil-card p-3 p-md-4 d-flex align-items-start gap-3">
                  <div
                    className="p-2 rounded-3 flex-shrink-0"
                    style={{
                      backgroundColor: 'var(--color-light-green)',
                      color: 'var(--color-deep-green)',
                    }}
                  >
                    <Mail size={20} />
                  </div>
                  <div>
                    <h6 className="mb-1">Email Resmi</h6>
                    {profile?.email ? (
                      <a
                        href={`mailto:${profile.email}`}
                        className="small text-success fw-semibold text-decoration-none"
                      >
                        {profile.email}
                      </a>
                    ) : (
                      <p className="small text-muted mb-0">
                        Email resmi belum diperbarui administrator.
                      </p>
                    )}
                  </div>
                </div>

                {(profile?.instagram || profile?.facebook) && (
                  <div className="alfadhil-card p-3 p-md-4">
                    <h6 className="mb-2">Media Sosial Resmi</h6>
                    <div className="d-flex flex-wrap gap-2">
                      {profile?.instagram && (
                        <a
                          href={
                            profile.instagram.startsWith('http')
                              ? profile.instagram
                              : `https://instagram.com/${profile.instagram.replace('@', '')}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="btn-alfadhil-outline btn-sm"
                        >
                          <InstagramIcon size={15} />
                          <span>Instagram</span>
                        </a>
                      )}
                      {profile?.facebook && (
                        <a
                          href={
                            profile.facebook.startsWith('http')
                              ? profile.facebook
                              : `https://facebook.com/${profile.facebook}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="btn-alfadhil-outline btn-sm"
                        >
                          <FacebookIcon size={15} />
                          <span>Facebook</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="alfadhil-card overflow-hidden">
                {mapEmbedSrc ? (
                  <div style={{ aspectRatio: '16 / 10' }}>
                    <iframe
                      src={mapEmbedSrc}
                      title="Peta Lokasi Pondok Pesantren AL-FADHIL"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                ) : (
                  <div className="p-4 text-center bg-soft-gray">
                    <MapPin size={28} className="text-success mb-2" />
                    <h6 className="mb-1">Peta Lokasi Google Maps</h6>
                    <p className="small text-muted mb-0">
                      Tautan semat (embed) Google Maps belum diatur oleh administrator.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-7">
              <div className="alfadhil-card p-4 p-md-5">
                <SectionHeader
                  eyebrow="Kirim Pesan"
                  title="Formulir Pertanyaan & Silaturahmi"
                  subtitle="Pesan yang Anda kirimkan akan tersimpan dan ditinjau langsung oleh pengurus pondok pesantren."
                  className="mb-4"
                />

                {submitSuccess && (
                  <div className="alert alert-success d-flex align-items-start gap-2 mb-4">
                    <CheckCircle2 size={20} className="flex-shrink-0 mt-1" />
                    <div>
                      <strong>Pesan Berhasil Terkirim</strong>
                      <p className="small mb-0">
                        Terima kasih telah menghubungi Pondok Pesantren AL-FADHIL. Pengurus kami
                        akan meninjau pesan Anda dan menghubungi melalui WhatsApp.
                      </p>
                    </div>
                  </div>
                )}

                {submitError && (
                  <div className="alert alert-danger d-flex align-items-center gap-2 mb-4">
                    <AlertCircle size={18} />
                    <span>{submitError}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="contact_name" className="form-label">
                        Nama Lengkap <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        id="contact_name"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        className={`form-control ${fieldErrors.name ? 'is-invalid' : ''}`}
                        placeholder="Masukkan nama Anda"
                        disabled={submitting}
                      />
                      {fieldErrors.name && (
                        <div className="invalid-feedback">{fieldErrors.name}</div>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact_whatsapp" className="form-label">
                        Nomor WhatsApp <span className="text-danger">*</span>
                      </label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        id="contact_whatsapp"
                        name="whatsapp_number"
                        value={form.whatsapp_number}
                        onChange={handleChange}
                        className={`form-control ${
                          fieldErrors.whatsapp_number ? 'is-invalid' : ''
                        }`}
                        placeholder="Contoh: 081234567890"
                        disabled={submitting}
                      />
                      {fieldErrors.whatsapp_number && (
                        <div className="invalid-feedback">{fieldErrors.whatsapp_number}</div>
                      )}
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact_subject" className="form-label">
                        Subjek Pesan <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        id="contact_subject"
                        name="subject"
                        value={form.subject}
                        onChange={handleChange}
                        className={`form-control ${fieldErrors.subject ? 'is-invalid' : ''}`}
                        placeholder="Contoh: Informasi Pendaftaran Santri Baru"
                        disabled={submitting}
                      />
                      {fieldErrors.subject && (
                        <div className="invalid-feedback">{fieldErrors.subject}</div>
                      )}
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact_message" className="form-label">
                        Isi Pesan <span className="text-danger">*</span>
                      </label>
                      <textarea
                        id="contact_message"
                        name="message"
                        rows="5"
                        value={form.message}
                        onChange={handleChange}
                        className={`form-control ${fieldErrors.message ? 'is-invalid' : ''}`}
                        placeholder="Tuliskan pertanyaan atau pesan Anda secara lengkap..."
                        disabled={submitting}
                      />
                      {fieldErrors.message && (
                        <div className="invalid-feedback">{fieldErrors.message}</div>
                      )}
                    </div>

                    <div className="col-12 pt-2">
                      <button
                        type="submit"
                        className="btn-alfadhil-primary w-100 py-3"
                        disabled={submitting}
                      >
                        {submitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm" role="status" />
                            <span>Mengirim Pesan...</span>
                          </>
                        ) : (
                          <>
                            <Send size={17} />
                            <span>Kirim Pesan Sekarang</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
import React from 'react';
import { Link } from 'react-router-dom';
import {
  UserPlus,
  HeartHandshake,
  Image,
  Mail,
  ArrowRight,
  Building2,
  BookOpen,
} from 'lucide-react';
import StatCard from '../../components/admin/StatCard.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import DataStateWrapper from '../../components/common/DataStateWrapper.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { adminService } from '../../services/adminService.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

export default function AdminDashboardPage() {
  const { data, loading, error, refetch } = useFetch(
    () => adminService.getDashboardStats(),
    []
  );

  const stats = data?.stats || {};
  const recentRegistrations = Array.isArray(data?.recent_registrations)
    ? data.recent_registrations
    : [];
  const pendingDonations = Array.isArray(data?.pending_donations)
    ? data.pending_donations
    : [];

  return (
    <DataStateWrapper loading={loading} error={error} onRetry={refetch}>
      {/* Banner Sambutan */}
      <div
        className="bg-deep-green bg-islamic-lattice-light rounded-4 p-4 mb-4 text-white d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3"
        style={{ borderBottom: '3px solid var(--color-gold-yellow)' }}
      >
        <div>
          <h4 className="text-white font-heading mb-1">
            Assalamu’alaikum, Selamat Datang di Panel Administrator
          </h4>
          <p className="small mb-0" style={{ color: 'rgba(255, 255, 255, 0.82)' }}>
            Kelola profil pondok, program pendidikan, pendaftaran santri baru, verifikasi donasi,
            dan galeri kegiatan dalam satu pusat kendali terpadu.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2 flex-shrink-0">
          <Link to="/admin/profil-pondok" className="btn-alfadhil-gold btn-sm">
            <Building2 size={15} />
            <span>Edit Profil Pondok</span>
          </Link>
          <Link to="/admin/program-pendidikan" className="btn btn-sm btn-light fw-semibold">
            <BookOpen size={15} className="me-1" />
            <span>Program</span>
          </Link>
        </div>
      </div>

      {/* Kartu Statistik Utama */}
      <div className="row g-3 g-md-4 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Calon Santri Terdaftar"
            value={stats.total_registrations ?? 0}
            subtitle="Total formulir masuk"
            badgeText={
              stats.pending_registrations > 0 ? `${stats.pending_registrations} Baru` : null
            }
            icon={UserPlus}
            to="/admin/pendaftaran"
          />
        </div>

        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Donasi Terverifikasi"
            value={formatCurrency(stats.verified_donation_amount ?? 0)}
            subtitle={`${stats.total_donation_programs ?? 0} program aktif`}
            badgeText={
              stats.pending_donations > 0 ? `${stats.pending_donations} Menunggu` : null
            }
            icon={HeartHandshake}
            to="/admin/donasi"
          />
        </div>

        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Dokumentasi Galeri"
            value={stats.total_gallery_photos ?? 0}
            subtitle="Foto kegiatan terpublikasi"
            icon={Image}
            to="/admin/galeri"
          />
        </div>

        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Pesan Pengunjung"
            value={stats.total_messages ?? 0}
            subtitle="Pesan melalui halaman kontak"
            badgeText={
              stats.unread_messages > 0 ? `${stats.unread_messages} Belum Dibaca` : null
            }
            icon={Mail}
            to="/admin/pesan"
          />
        </div>
      </div>

      {/* Dua Tabel Aktivitas Terbaru */}
      <div className="row g-4">
        {/* Pendaftar Santri Terbaru */}
        <div className="col-lg-6">
          <div className="alfadhil-card h-100 overflow-hidden d-flex flex-column">
            <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
              <div>
                <h6 className="mb-0 fw-bold">Pendaftar Calon Santri Terbaru</h6>
                <span className="small text-muted">5 pendaftaran terakhir yang masuk</span>
              </div>
              <Link
                to="/admin/pendaftaran"
                className="small fw-semibold text-success text-decoration-none d-inline-flex align-items-center gap-1"
              >
                <span>Semua</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {recentRegistrations.length === 0 ? (
              <div className="p-4 text-center text-muted small my-auto">
                Belum ada pendaftaran calon santri yang masuk.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="bg-light-green">
                    <tr style={{ fontSize: 'var(--text-xs)' }}>
                      <th className="py-3 px-4">Kode & Nama</th>
                      <th className="py-3 px-3">Program</th>
                      <th className="py-3 px-4 text-end">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRegistrations.map((reg) => (
                      <tr key={reg.id}>
                        <td className="py-3 px-4">
                          <div className="fw-semibold small">{reg.full_name}</div>
                          <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                            {reg.registration_code} &bull; {formatDate(reg.created_at)}
                          </span>
                        </td>
                        <td className="py-3 px-3 small">
                          {reg.educational_program?.name || '-'}
                        </td>
                        <td className="py-3 px-4 text-end">
                          <StatusBadge status={reg.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Konfirmasi Donasi Menunggu Verifikasi */}
        <div className="col-lg-6">
          <div className="alfadhil-card h-100 overflow-hidden d-flex flex-column">
            <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
              <div>
                <h6 className="mb-0 fw-bold">Konfirmasi Donasi Menunggu Verifikasi</h6>
                <span className="small text-muted">Periksa bukti transfer dan verifikasi</span>
              </div>
              <Link
                to="/admin/donasi"
                className="small fw-semibold text-success text-decoration-none d-inline-flex align-items-center gap-1"
              >
                <span>Kelola</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {pendingDonations.length === 0 ? (
              <div className="p-4 text-center text-muted small my-auto">
                Tidak ada konfirmasi donasi yang menunggu verifikasi saat ini.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="bg-light-green">
                    <tr style={{ fontSize: 'var(--text-xs)' }}>
                      <th className="py-3 px-4">Donatur & Program</th>
                      <th className="py-3 px-3">Nominal</th>
                      <th className="py-3 px-4 text-end">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingDonations.map((don) => (
                      <tr key={don.id}>
                        <td className="py-3 px-4">
                          <div className="fw-semibold small">{don.donor_name}</div>
                          <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                            {don.program?.title || '-'}
                          </span>
                        </td>
                        <td className="py-3 px-3 fw-semibold small text-success">
                          {formatCurrency(don.amount)}
                        </td>
                        <td className="py-3 px-4 text-end">
                          <StatusBadge status={don.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </DataStateWrapper>
  );
}
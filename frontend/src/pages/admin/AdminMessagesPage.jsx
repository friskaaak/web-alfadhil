import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Mail,
  MailOpen,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  X,
  MessageCircle,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import DataStateWrapper from '../../components/common/DataStateWrapper.jsx';
import { adminService } from '../../services/adminService.js';
import { formatDate, buildWhatsAppUrl } from '../../utils/formatters.js';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [readFilter, setReadFilter] = useState('');
  const [selectedMsg, setSelectedMsg] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { per_page: 30 };
      if (search.trim()) params.search = search.trim();
      if (readFilter !== '') params.is_read = readFilter;

      const res = await adminService.getContactMessages(params);
      setMessages(res.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat daftar pesan masuk.');
    } finally {
      setLoading(false);
    }
  }, [search, readFilter]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleOpenMessage = async (msg) => {
    setSelectedMsg(msg);
    if (!msg.is_read) {
      try {
        await adminService.markMessageAsRead(msg.id, true);
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, is_read: true } : m))
        );
      } catch {
        // Abaikan jika gagal menandai otomatis
      }
    }
  };

  const handleToggleRead = async (msg) => {
    try {
      await adminService.markMessageAsRead(msg.id, !msg.is_read);
      loadMessages();
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Gagal memperbarui status pesan.',
      });
    }
  };

  const handleDelete = async (msg) => {
    if (!window.confirm(`Hapus pesan dari "${msg.name}"?`)) return;
    try {
      await adminService.deleteContactMessage(msg.id);
      setFeedback({ type: 'success', text: 'Pesan pengunjung berhasil dihapus.' });
      if (selectedMsg?.id === msg.id) setSelectedMsg(null);
      loadMessages();
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: err.response?.data?.message || 'Gagal menghapus pesan.',
      });
    }
  };

  return (
    <>
      {feedback.text && (
        <div
          className={`alert alert-${feedback.type} d-flex align-items-center gap-2 small mb-4`}
        >
          {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="alfadhil-card p-3 p-md-4 mb-4">
        <div className="row g-3">
          <div className="col-md-7">
            <div className="input-group">
              <span className="input-group-text bg-white">
                <Search size={16} className="text-muted" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control"
                placeholder="Cari pengirim, nomor WA, atau subjek pesan..."
              />
            </div>
          </div>
          <div className="col-md-5">
            <select
              value={readFilter}
              onChange={(e) => setReadFilter(e.target.value)}
              className="form-select"
            >
              <option value="">Semua Pesan Masuk</option>
              <option value="false">Belum Dibaca</option>
              <option value="true">Sudah Dibaca</option>
            </select>
          </div>
        </div>
      </div>

      <DataStateWrapper
        loading={loading}
        error={error}
        isEmpty={messages.length === 0}
        emptyMessage="Belum ada pesan masuk dari pengunjung website."
        onRetry={loadMessages}
      >
        <div className="alfadhil-card overflow-hidden">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="bg-light-green">
                <tr style={{ fontSize: 'var(--text-xs)' }}>
                  <th className="py-3 px-4">Pengirim</th>
                  <th>Subjek Pesan</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                  <th className="text-end px-4">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((msg) => (
                  <tr key={msg.id} className={!msg.is_read ? 'fw-semibold bg-light' : ''}>
                    <td className="px-4">
                      <div className="small">{msg.name}</div>
                      <span className="text-muted fw-normal" style={{ fontSize: '0.75rem' }}>
                        {msg.whatsapp_number || msg.email || '-'}
                      </span>
                    </td>
                    <td className="small">{msg.subject}</td>
                    <td className="small text-muted fw-normal">{formatDate(msg.created_at)}</td>
                    <td>
                      <StatusBadge status={msg.is_read ? 'read' : 'unread'} />
                    </td>
                    <td className="text-end px-4 text-nowrap">
                      <button
                        type="button"
                        onClick={() => handleOpenMessage(msg)}
                        className="btn btn-sm btn-outline-success me-2"
                        title="Baca Pesan"
                      >
                        <Eye size={14} className="me-1" />
                        <span>Baca</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleRead(msg)}
                        className="btn btn-sm btn-outline-secondary me-2"
                        title={msg.is_read ? 'Tandai Belum Dibaca' : 'Tandai Sudah Dibaca'}
                      >
                        {msg.is_read ? <Mail size={14} /> : <MailOpen size={14} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(msg)}
                        className="btn btn-sm btn-outline-danger"
                        title="Hapus Pesan"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </DataStateWrapper>

      {/* Modal Detail Pesan */}
      {selectedMsg && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1060 }}
        >
          <div className="bg-white rounded-4 p-4 w-100 shadow-lg" style={{ maxWidth: '580px' }}>
            <div className="d-flex justify-content-between align-items-start mb-3 pb-2 border-bottom">
              <div>
                <h5 className="fw-bold mb-1">{selectedMsg.subject}</h5>
                <div className="small text-muted">
                  Dari: <strong>{selectedMsg.name}</strong> (
                  {selectedMsg.whatsapp_number || selectedMsg.email || '-'}) &bull;{' '}
                  {formatDate(selectedMsg.created_at)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMsg(null)}
                className="btn btn-sm btn-light rounded-circle"
              >
                <X size={18} />
              </button>
            </div>

            <div
              className="p-3 rounded-3 bg-soft-gray mb-4 small"
              style={{ whiteSpace: 'pre-line', lineHeight: 1.75 }}
            >
              {selectedMsg.message}
            </div>

            <div className="d-flex justify-content-between align-items-center">
              {selectedMsg.whatsapp_number ? (
                <a
                  href={buildWhatsAppUrl(
                    selectedMsg.whatsapp_number,
                    `Assalamu'alaikum ${selectedMsg.name}, menanggapi pesan Anda mengenai "${selectedMsg.subject}" di website Pondok Pesantren AL-FADHIL:\n\n`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-alfadhil-outline btn-sm"
                >
                  <MessageCircle size={15} />
                  <span>Balas via WhatsApp</span>
                </a>
              ) : selectedMsg.email ? (
                <a
                  href={`mailto:${selectedMsg.email}?subject=Re: ${encodeURIComponent(
                    selectedMsg.subject
                  )}`}
                  className="btn-alfadhil-outline btn-sm"
                >
                  <Mail size={15} />
                  <span>Balas via Email</span>
                </a>
              ) : (
                <div />
              )}
              <button
                type="button"
                onClick={() => setSelectedMsg(null)}
                className="btn-alfadhil-primary btn-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
import React from 'react';
import { Clock, CheckCircle2, XCircle, Eye, Mail, MailOpen } from 'lucide-react';

const STATUS_MAP = {
  pending: {
    label: 'Menunggu Verifikasi',
    bg: '#FEF9C3',
    color: '#854D0E',
    icon: Clock,
  },
  reviewed: {
    label: 'Sedang Ditinjau',
    bg: '#E0F2FE',
    color: '#075985',
    icon: Eye,
  },
  accepted: {
    label: 'Diterima',
    bg: '#DCFCE7',
    color: '#14532D',
    icon: CheckCircle2,
  },
  verified: {
    label: 'Terverifikasi',
    bg: '#DCFCE7',
    color: '#14532D',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Ditolak',
    bg: '#FEE2E2',
    color: '#991B1B',
    icon: XCircle,
  },
  unread: {
    label: 'Belum Dibaca',
    bg: '#FEF9C3',
    color: '#854D0E',
    icon: Mail,
  },
  read: {
    label: 'Sudah Dibaca',
    bg: '#F5F5F5',
    color: '#525252',
    icon: MailOpen,
  },
};

export default function StatusBadge({ status, customLabel }) {
  const cfg = STATUS_MAP[status] || {
    label: status || '-',
    bg: '#F5F5F5',
    color: '#171717',
    icon: Clock,
  };
  const Icon = cfg.icon;

  return (
    <span
      className="d-inline-flex align-items-center gap-1 fw-semibold"
      style={{
        backgroundColor: cfg.bg,
        color: cfg.color,
        padding: '0.3rem 0.75rem',
        borderRadius: 'var(--radius-pill)',
        fontSize: 'var(--text-xs)',
      }}
    >
      <Icon size={13} />
      <span>{customLabel || cfg.label}</span>
    </span>
  );
}
const STORAGE_BASE = (import.meta.env.VITE_STORAGE_URL || 'http://127.0.0.1:8000/storage').replace(/\/$/, '');

export function createPlaceholderVisual(label = 'Pondok Pesantren AL-FADHIL') {
  const safeLabel = String(label).replace(/[<>&'"]/g, '');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#14532D"/>
          <stop offset="100%" stop-color="#166534"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#bg)"/>
      <g fill="none" stroke="#EAB308" stroke-opacity="0.24" stroke-width="2">
        <rect x="310" y="160" width="180" height="180"/>
        <rect x="310" y="160" width="180" height="180" transform="rotate(45 400 250)"/>
        <circle cx="400" cy="250" r="46"/>
      </g>
      <text x="400" y="425" fill="#FFFFFF" font-family="Georgia, serif" font-size="24" font-weight="bold" text-anchor="middle">
        ${safeLabel}
      </text>
      <text x="400" y="458" fill="#EAB308" font-family="Arial, sans-serif" font-size="13" letter-spacing="2" text-anchor="middle">
        DOKUMENTASI RESMI BELUM DIUNGGAH
      </text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getStorageUrl(path, fallbackLabel = 'Pondok Pesantren AL-FADHIL') {
  if (!path) return createPlaceholderVisual(fallbackLabel);
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  if (path && (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:'))) {
  return path;
}
  }
  const cleanPath = path.replace(/^\/?(storage\/)?/, '');
  return `${STORAGE_BASE}/${cleanPath}`;
}

export function formatCurrency(value) {
  const numeric = Number(value || 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numeric);
}

export function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function buildWhatsAppUrl(phone, message = '') {
  if (!phone) return '#';
  let cleaned = String(phone).replace(/[^0-9]/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = `62${cleaned.slice(1)}`;
  }
  const encodedMsg = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${cleaned}${encodedMsg}`;
}
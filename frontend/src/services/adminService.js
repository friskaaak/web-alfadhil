import api from './api.js';

export const adminService = {
  // Autentikasi & Akun
  login: (credentials) => api.post('/admin/login', credentials),
  logout: () => api.post('/admin/logout'),
  getMe: () => api.get('/admin/me'),
  updateAccount: (payload) => api.put('/admin/account', payload),

  // Dashboard Overview
  getDashboardStats: () => api.get('/admin/dashboard'),

  // Profil Pondok
  getPondokProfile: () => api.get('/admin/pondok-profile'),
  updatePondokProfile: (payload) => api.put('/admin/pondok-profile', payload),
  uploadPondokImage: (formData) =>
    api.post('/admin/pondok-profile/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Program Pendidikan
  getPrograms: () => api.get('/admin/educational-programs'),
  createProgram: (payload) => api.post('/admin/educational-programs', payload),
  updateProgram: (id, payload) => api.put(`/admin/educational-programs/${id}`, payload),
  deleteProgram: (id) => api.delete(`/admin/educational-programs/${id}`),

  // Informasi Pendaftaran
  getRegistrationInfo: () => api.get('/admin/registration-info'),
  updateRegistrationInfo: (payload) => api.put('/admin/registration-info', payload),

  // Data Pendaftaran Santri
  getRegistrations: (params = {}) => api.get('/admin/student-registrations', { params }),
  updateRegistrationStatus: (id, payload) =>
    api.patch(`/admin/student-registrations/${id}`, payload),
  deleteRegistration: (id) => api.delete(`/admin/student-registrations/${id}`),

  // Program & Konfirmasi Donasi
  getDonationPrograms: () => api.get('/admin/donation-programs'),
  createDonationProgram: (formData) =>
    api.post('/admin/donation-programs', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateDonationProgram: (id, formData) => {
    formData.append('_method', 'PUT');
    return api.post(`/admin/donation-programs/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteDonationProgram: (id) => api.delete(`/admin/donation-programs/${id}`),
  getDonationConfirmations: (params = {}) =>
    api.get('/admin/donation-confirmations', { params }),
  verifyDonationConfirmation: (id, payload) =>
    api.post(`/admin/donation-confirmations/${id}/verify`, payload),

  // Galeri Acara
  getGalleryCategories: () => api.get('/admin/gallery-categories'),
  createGalleryCategory: (payload) => api.post('/admin/gallery-categories', payload),
  deleteGalleryCategory: (id) => api.delete(`/admin/gallery-categories/${id}`),
  getGalleryPhotos: (params = {}) => api.get('/admin/gallery', { params }),
  uploadGalleryPhoto: (formData) =>
    api.post('/admin/gallery', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateGalleryPhoto: (id, payload) => api.put(`/admin/gallery/${id}`, payload),
  deleteGalleryPhoto: (id) => api.delete(`/admin/gallery/${id}`),

  // Pesan Kontak
  getContactMessages: (params = {}) => api.get('/admin/contact-messages', { params }),
  markMessageAsRead: (id, isRead = true) =>
    api.patch(`/admin/contact-messages/${id}`, { is_read: isRead }),
  deleteContactMessage: (id) => api.delete(`/admin/contact-messages/${id}`),
};
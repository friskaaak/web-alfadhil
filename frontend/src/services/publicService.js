import api from './api.js';

export const publicService = {
  getPondokProfile: () => api.get('/pondok-profile'),
  getEducationalPrograms: () => api.get('/educational-programs'),
  getRegistrationInfo: () => api.get('/registration-info'),
  submitStudentRegistration: (payload) => api.post('/student-registrations', payload),
  getDonationPrograms: () => api.get('/donation-programs'),
  submitDonationConfirmation: (formData) =>
    api.post('/donation-confirmations', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getGalleryCategories: () => api.get('/gallery-categories'),
  getGalleryPhotos: (params = {}) => api.get('/gallery', { params }),
  submitContactMessage: (payload) => api.post('/contact-messages', payload),
};
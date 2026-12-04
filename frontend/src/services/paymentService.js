import api from './api';

export const paymentService = {
  async getConfig() {
    const { data } = await api.get('/payments/config');
    return data.data;
  },

  async createCheckoutSession(bookingId) {
    const { data } = await api.post('/payments/create-checkout-session', {
      bookingId,
    });
    return data.data;
  },

  async verifySession(sessionId) {
    const { data } = await api.post('/payments/verify-session', { sessionId });
    return data.data.booking;
  },
};

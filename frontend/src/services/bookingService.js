import api from './api';

export const bookingService = {
  async getAvailability(propertyId, params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => Boolean(v))
    );
    const { data } = await api.get(`/bookings/availability/${propertyId}`, {
      params: cleanParams,
    });
    return data.data;
  },

  async createBooking(payload) {
    const { data } = await api.post('/bookings', payload);
    return data.data.booking;
  },

  async getMyBookings() {
    const { data } = await api.get('/bookings/me');
    return data.data.bookings;
  },

  async getHostBookings() {
    const { data } = await api.get('/bookings/host');
    return data.data.bookings;
  },

  async cancelBooking(bookingId) {
    const { data } = await api.patch(`/bookings/${bookingId}/cancel`);
    return data.data.booking;
  },

  async updateBookingStatus(bookingId, status) {
    const { data } = await api.patch(`/bookings/${bookingId}/status`, { status });
    return data.data.booking;
  },
};

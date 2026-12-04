import api from './api';

export const reviewService = {
  async getPropertyReviews(propertyId) {
    const { data } = await api.get(`/reviews/property/${propertyId}`);
    return data.data.reviews;
  },

  async checkEligibility(propertyId) {
    const { data } = await api.get(`/reviews/property/${propertyId}/eligibility`);
    return data.data;
  },

  async getMyReviews() {
    const { data } = await api.get('/reviews/me');
    return data.data.reviews;
  },

  async createReview(payload) {
    const { data } = await api.post('/reviews', payload);
    return data.data;
  },

  async updateReview(reviewId, payload) {
    const { data } = await api.patch(`/reviews/${reviewId}`, payload);
    return data.data;
  },

  async deleteReview(reviewId) {
    const { data } = await api.delete(`/reviews/${reviewId}`);
    return data.data;
  },
};

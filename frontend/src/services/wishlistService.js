import api from './api';

export const wishlistService = {
  async getWishlist() {
    const { data } = await api.get('/wishlist');
    return data.data.properties;
  },

  async addToWishlist(propertyId) {
    const { data } = await api.post(`/wishlist/${propertyId}`);
    return data.data.properties;
  },

  async removeFromWishlist(propertyId) {
    const { data } = await api.delete(`/wishlist/${propertyId}`);
    return data.data.properties;
  },
};

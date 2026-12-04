import api from './api';

export const propertyService = {
  async getProperties(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== '' && value !== undefined && value !== null
      )
    );
    const { data } = await api.get('/properties', { params: cleanParams });
    return {
      properties: data.data.properties,
      meta: data.meta,
    };
  },

  async getPropertyById(id) {
    const { data } = await api.get(`/properties/${id}`);
    return data.data.property;
  },

  async getMyHostProperties() {
    const { data } = await api.get('/properties/host/mine');
    return data.data.properties;
  },

  async createProperty(formData) {
    const { data } = await api.post('/properties', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.property;
  },

  async updateProperty(id, formData) {
    const { data } = await api.patch(`/properties/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.property;
  },

  async deleteProperty(id) {
    const { data } = await api.delete(`/properties/${id}`);
    return data.data;
  },
};

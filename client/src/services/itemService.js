import api from './api';

export const itemService = {
  async list(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    );
    const { data } = await api.get('/items', { params: cleanParams });
    const payload = data?.data;
    if (!payload || !Array.isArray(payload.items)) {
      throw new Error('Invalid items response from server');
    }
    return payload;
  },

  async listMy(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    );
    const { data } = await api.get('/items/my', { params: cleanParams });
    return data.data;
  },

  async getById(id) {
    const { data } = await api.get(`/items/${id}`);
    return data.data.item;
  },

  async getMatches(id) {
    const { data } = await api.get(`/items/${id}/matches`);
    return data.data.matches;
  },

  async getLikes(id) {
    const { data } = await api.get(`/posts/${id}/likes`);
    return data.data;
  },

  async like(id) {
    const { data } = await api.post(`/posts/${id}/like`);
    return data.data;
  },

  async unlike(id) {
    const { data } = await api.delete(`/posts/${id}/like`);
    return data.data;
  },

  async recordView(id) {
    const { data } = await api.post(`/posts/${id}/view`);
    return data.data;
  },

  async create(formData) {
    const { data } = await api.post('/items', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.item;
  },

  async update(id, formData) {
    const { data } = await api.patch(`/items/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.item;
  },

  async updateStatus(id, status) {
    const { data } = await api.patch(`/items/${id}/status`, { status });
    return data.data.item;
  },

  async remove(id) {
    const { data } = await api.delete(`/items/${id}`);
    return data;
  },
};

import api from './api';

export const feedbackService = {
  async create(payload) {
    const { data } = await api.post('/feedback', payload);
    return data.data.feedback;
  },

  async listMine(params = {}) {
    const { data } = await api.get('/feedback/my-feedback', { params });
    return data.data;
  },

  async getMine(feedbackId) {
    const { data } = await api.get(`/feedback/${feedbackId}`);
    return data.data.feedback;
  },

  async updateMine(feedbackId, payload) {
    const { data } = await api.put(`/feedback/${feedbackId}`, payload);
    return data.data.feedback;
  },

  async deleteMine(feedbackId) {
    const { data } = await api.delete(`/feedback/${feedbackId}`);
    return data;
  },
};

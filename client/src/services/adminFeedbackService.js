import api from './api';

export const adminFeedbackService = {
  async list(params = {}) {
    const { data } = await api.get('/admin/feedback', { params });
    return data.data;
  },

  async getStatistics() {
    const { data } = await api.get('/admin/feedback/statistics');
    return data.data.statistics;
  },

  async get(feedbackId) {
    const { data } = await api.get(`/admin/feedback/${feedbackId}`);
    return data.data.feedback;
  },

  async updateStatus(feedbackId, status) {
    const { data } = await api.patch(`/admin/feedback/${feedbackId}/status`, { status });
    return data.data.feedback;
  },

  async respond(feedbackId, adminResponse) {
    const { data } = await api.patch(`/admin/feedback/${feedbackId}/response`, {
      adminResponse,
    });
    return data.data.feedback;
  },

  async delete(feedbackId) {
    const { data } = await api.delete(`/admin/feedback/${feedbackId}`);
    return data;
  },
};

import api from './api';

export const adminService = {
  async getStats() {
    const { data } = await api.get('/admin/stats');
    return data.data;
  },

  async listUsers(params = {}) {
    const { data } = await api.get('/admin/users', { params });
    return data.data;
  },

  async updateUserStatus(userId, status) {
    const { data } = await api.patch(`/admin/users/${userId}/status`, { status });
    return data.data.user;
  },

  async listReports(params = {}) {
    const { data } = await api.get('/admin/reports', { params });
    return data.data;
  },

  async reviewReport(reportId, payload) {
    const { data } = await api.patch(`/admin/reports/${reportId}/review`, payload);
    return data.data.report;
  },

  async listCategories() {
    const { data } = await api.get('/admin/categories');
    return data.data.categories;
  },

  async createCategory(payload) {
    const { data } = await api.post('/admin/categories', payload);
    return data.data.category;
  },

  async listCampuses() {
    const { data } = await api.get('/admin/campuses');
    return data.data.campuses;
  },

  async createCampus(payload) {
    const { data } = await api.post('/admin/campuses', payload);
    return data.data.campus;
  },
};

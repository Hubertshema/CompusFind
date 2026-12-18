import api from './api';

export const notificationService = {
  async list(params = {}) {
    const { data } = await api.get('/notifications', { params });
    return data.data;
  },

  async markAsRead(id) {
    const { data } = await api.patch(`/notifications/${id}/read`);
    return data.data.notification;
  },

  async markAllAsRead() {
    const { data } = await api.patch('/notifications/read-all');
    return data;
  },
};

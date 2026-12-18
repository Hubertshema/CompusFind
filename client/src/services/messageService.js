import api from './api';

export const messageService = {
  async listConversations() {
    const { data } = await api.get('/conversations');
    return data.data.conversations;
  },

  async startConversation(payload) {
    const { data } = await api.post('/conversations', payload);
    return data.data.conversation;
  },

  async getMessages(conversationId, params = {}) {
    const { data } = await api.get(`/conversations/${conversationId}/messages`, { params });
    return data.data;
  },

  async sendMessage(conversationId, content) {
    const { data } = await api.post(`/conversations/${conversationId}/messages`, { content });
    return data.data.message;
  },

  async markRead(conversationId) {
    const { data } = await api.patch(`/conversations/${conversationId}/read`);
    return data;
  },
};

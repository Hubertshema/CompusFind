import api from './api';

export const claimService = {
  async submit(payload) {
    const { data } = await api.post('/claims', payload);
    return data.data.claim;
  },

  async listMy() {
    const { data } = await api.get('/claims/my');
    return data.data.claims;
  },

  async listForItem(itemId) {
    const { data } = await api.get(`/claims/item/${itemId}`);
    return data.data.claims;
  },

  async review(claimId, payload) {
    const { data } = await api.patch(`/claims/${claimId}/review`, payload);
    return data.data.claim;
  },
};

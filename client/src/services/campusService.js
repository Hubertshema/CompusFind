import api from './api';

export const campusService = {
  async list() {
    const { data } = await api.get('/campuses');
    return data.data.campuses;
  },
};

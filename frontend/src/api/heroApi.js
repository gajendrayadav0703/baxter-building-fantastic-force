import { apiRequest } from './apiClient';

export const heroApi = {
  getHeroes: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.append('search', params.search);
    if (params.status && params.status !== 'all') searchParams.append('status', params.status);
    if (params.minPower) searchParams.append('minPower', params.minPower);
    const query = searchParams.toString();
    return apiRequest(`/heroes${query ? `?${query}` : ''}`);
  },

  getHeroById: (id) => apiRequest(`/heroes/${id}`),

  createHero: (data) =>
    apiRequest('/heroes', {
      method: 'POST',
      body: data,
    }),

  updateHero: (id, data) =>
    apiRequest(`/heroes/${id}`, {
      method: 'PATCH',
      body: data,
    }),

  addUnavailability: (id, data) =>
    apiRequest(`/heroes/${id}/unavailability`, {
      method: 'POST',
      body: data,
    }),

  deleteHero: (id) =>
    apiRequest(`/heroes/${id}`, {
      method: 'DELETE',
    }),

  seedHeroes: () => apiRequest('/heroes/seed'),
};

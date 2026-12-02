import { apiRequest } from './apiClient';

export const missionApi = {
  getMissions: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.status && params.status !== 'all') searchParams.append('status', params.status);
    if (params.threat && params.threat !== 'all') searchParams.append('threat', params.threat);
    if (params.priority && params.priority !== 'all') searchParams.append('priority', params.priority);
    if (params.category && params.category !== 'all') searchParams.append('category', params.category);
    if (params.search) searchParams.append('search', params.search);
    const query = searchParams.toString();
    return apiRequest(`/missions${query ? `?${query}` : ''}`);
  },

  getMissionById: (id) => apiRequest(`/missions/${id}`),

  getHeroMissions: (heroId) => apiRequest(`/missions/hero/${heroId}`),

  createMission: (data) =>
    apiRequest('/missions', {
      method: 'POST',
      body: data,
    }),

  updateTracking: (id, data) =>
    apiRequest(`/missions/${id}/tracking`, {
      method: 'PATCH',
      body: data,
    }),

  reopenMission: (id, extendHours = 4) =>
    apiRequest(`/missions/${id}/reopen`, {
      method: 'POST',
      body: { extendHours },
    }),

  deleteMission: (id) =>
    apiRequest(`/missions/${id}`, {
      method: 'DELETE',
    }),

  seedMissions: () => apiRequest('/missions/seed'),
};

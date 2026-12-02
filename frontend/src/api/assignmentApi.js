import { apiRequest } from './apiClient';

export const assignmentApi = {
  checkConflict: (heroId, missionId) =>
    apiRequest('/assignments/check', {
      method: 'POST',
      body: { heroId, missionId },
    }),

  assignHero: (heroId, missionId, roleInMission) =>
    apiRequest('/assignments', {
      method: 'POST',
      body: { heroId, missionId, roleInMission },
    }),

  releaseHero: (heroId, missionId) =>
    apiRequest('/assignments/release', {
      method: 'POST',
      body: { heroId, missionId },
    }),

  getRecommendations: (missionId) => apiRequest(`/assignments/recommendations/${missionId}`),

  previewRecommendations: (missionParams) =>
    apiRequest('/assignments/recommend-preview', {
      method: 'POST',
      body: missionParams,
    }),
};

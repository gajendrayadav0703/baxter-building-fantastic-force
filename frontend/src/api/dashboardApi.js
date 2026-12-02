import { apiRequest } from './apiClient';

export const dashboardApi = {
  getAnalytics: () => apiRequest('/dashboard/analytics'),
  getLeaderboard: () => apiRequest('/dashboard/leaderboard'),
  getSignals: () => apiRequest('/dashboard/signals'),
};

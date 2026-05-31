import apiClient from './client';

export const dashboardApi = {
  getStats: () => apiClient.get('/dashboard/stats'),
  getLowStock: (page = 1, limit = 10) => apiClient.get(`/dashboard/low-stock?page=${page}&limit=${limit}`),
  getRecentOrders: (limit = 5) => apiClient.get(`/dashboard/recent-orders?limit=${limit}`),
  getOrderActivity: (days = 30) => apiClient.get(`/dashboard/order-activity?days=${days}`),
};


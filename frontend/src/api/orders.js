import apiClient from './client';

export const ordersApi = {
  list: (page = 1, limit = 10, search = '') => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', limit);
    if (search) params.append('search', search);
    return apiClient.get(`/orders/?${params.toString()}`);
  },
  get: (id) => apiClient.get(`/orders/${id}`),
  create: (data) => apiClient.post('/orders/', data),
  cancel: (id) => apiClient.delete(`/orders/${id}`),
};
